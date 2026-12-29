"use strict";
/* 더빙 파티 — 소리 한 곳: 원음(가이드) 읽기 · 마이크 · 녹음 · 목소리 구간 재기 · Web Audio 재생.
 * 로컬은 audio-env.js 가 스피커 연결을 끊는다(무음 규칙) — 그래프·시계는 그대로 돈다. */
const AudioKit = (() => {
  let ctx = null;
  let stream = null;
  const live = new Set();
  const guide = {};

  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  async function decode(ab) {
    const c = ac();
    return await new Promise((ok, no) => { const p = c.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(() => {}); });   // 콜백과 약속이 둘 다 거절한다 — 약속 쪽을 안 받으면 «처리 안 된 오류»로 샌다(소리 없는 영상)
  }

  /** 원음 한 줄 — assets/clips/<clip>/[<lang>/]<line>.mp3 (화면 언어 · js/clip-locale.js) */
  async function loadGuide(clipId, lineId) {
    if (MyClips.get(clipId) || clipId.startsWith("pub")) return MyClips.guide(clipId, lineId);   // 내 장면 = 영상에서 떼어 낸 그 대사의 원래 소리
    const key = clipId + "/" + lineId;
    if (!guide[key]) {
      // 웹에서 한 파일이 무응답이어도 첫 화면과 다음 장면이 계속 기다리지 않게 한다.
      const abort = new AbortController();
      const timer = setTimeout(() => abort.abort(), 8000);
      const job = fetch(ClipLocale.guideUrl(clipId, lineId), { signal: abort.signal })
        .then((r) => {
          if (!r.ok) throw new Error("guide " + r.status);
          return r.arrayBuffer();
        })
        .then(decode)
        .catch(() => {
          if (guide[key] === job) delete guide[key];   // 메모리 경고 뒤 새로 받은 것까지 지우지 않는다
          return null;
        })
        .finally(() => clearTimeout(timer));
      guide[key] = job;
    }
    return guide[key];
  }

  /** 푼 원음을 놓는다(메모리 경고) — 지금 판이 쓰는 것은 판이 쥐고 있고, 나머지는 쓸 때 다시 받는다 */
  function dropGuides() { for (const k of Object.keys(guide)) delete guide[k]; }

  /** 파형 막대 높이 n개(0~1) */
  function peaks(buffer, n) {
    const out = new Array(n).fill(0);
    if (!buffer) return out;
    const d = buffer.getChannelData(0);
    const step = Math.max(1, Math.floor(d.length / n));
    let max = 0.0001;
    for (let i = 0; i < n; i++) {
      let m = 0;
      for (let j = i * step, e = Math.min(d.length, j + step); j < e; j += 4) m = Math.max(m, Math.abs(d[j]));
      out[i] = m;
      max = Math.max(max, m);
    }
    return out.map((v) => v / max);
  }

  let micSession = 0;
  function releaseMic() {
    micSession++;
    dropMeter();
    if (stream) stream.getTracks().forEach((t) => t.stop());
    stream = null;
  }

  /* 녹음 중 마이크 음량 — 녹음기가 쓰는 그 stream 에 귀만 하나 더 댄다(마이크를 또 열지 않는다).
   * 노드·버퍼는 마이크를 연 동안 한 벌만 두고 돌려쓴다(램 2GB 폰 · 매 프레임 새 배열 금지). */
  const METER = 1024, meterBuf = new Float32Array(METER);
  let meter = null;
  function dropMeter() {
    if (meter && meter.src) { try { meter.src.disconnect(); } catch (e) { /* 이미 끊김 */ } }
    meter = null;
  }
  /** 지금 음량 0(조용함)~1 · 못 재면 -1(소리 표본이 한 번도 안 온 마이크 포함 — 부르는 쪽은 옛 신호 막대로 돌아간다) */
  function level() {
    if (!stream || !stream.active) return -1;
    if (!meter || meter.stream !== stream) {
      dropMeter();
      meter = { stream, src: null, an: null, heard: false };
      try {
        const c = ac(), an = c.createAnalyser(), src = c.createMediaStreamSource(stream);
        an.fftSize = METER;
        src.connect(an);
        meter.src = src; meter.an = an;
      } catch (e) { /* 못 붙임 = 이 마이크에선 -1 */ }
    }
    if (!meter.an || !ctx || ctx.state !== "running") return -1;
    meter.an.getFloatTimeDomainData(meterBuf);
    let s = 0;
    for (let i = 0; i < METER; i++) s += meterBuf[i] * meterBuf[i];
    if (s > 0) meter.heard = true;
    if (!meter.heard) return -1;
    return Math.max(0, Math.min(1, (10 * Math.log10(s / METER + 1e-9) + 45) / 37));   // -45dB 아래 = 조용함(방 소음) · -8dB = 꽉 참
  }

  // 첫 응답은 그대로 둔다. 거절·오류 뒤 다시 열었을 때 한 번만 성공을 보탠다.
  let micTracked = "";
  function micTrack(result, t0, e) {
    if (micTracked && (micTracked === "granted" || result !== "granted")) return;
    const event = micTracked ? "mic_recover" : "mic_ask";
    micTracked = result;
    try {
      if (typeof Shop !== "undefined" && Shop.track) Shop.track(event, { result, ms: Date.now() - t0, code: e ? String(e.name || e.message || "").slice(0, 30) : "" });
    } catch (x) { /* 계측 실패는 녹음과 무관 */ }
  }

  /* 여는 중에 또 부르면 같은 요청을 기다린다 — 따로 열면 먼저 온 것을 끈 뒤 늦은 요청이 빈 스트림(null)으로 돌아온다(t-261229-tcat).
   * 돌려주는 값은 여는 사이 releaseMic 이 불렸으면 null 일 수 있다. */
  let opening = null;
  function ensureMic() {
    if (stream && stream.active) return Promise.resolve(stream);
    if (opening && opening.session === micSession) return opening.job;
    const mine = opening = { session: micSession, job: null };
    mine.job = openMic(mine.session).finally(() => { if (opening === mine) opening = null; });
    return mine.job;
  }
  async function openMic(session) {
    /* ★ 계측(2026-12-13): 클립 고른 188명 중 71명이 녹음 전에 사라졌다 — 마이크 허락에서 막히는지 센다. 켤 때마다 첫 번 한 번만 */
    const t0 = Date.now();
    let input;
    try {
      input = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      micTrack("granted", t0);
    } catch (e) {
      micTrack(e && /NotAllowed|Permission|Security/i.test(e.name || "") ? "denied" : "error", t0, e);
      throw e;
    }
    if (session !== micSession || (stream && stream.active)) input.getTracks().forEach((t) => t.stop());
    else stream = input;
    return stream;
  }

  /** 녹음 시작 — { stop(), done: Promise<Blob>, started: Promise<boolean> }
   * started = 녹음기가 **소리 조각을 실제로 내보내기 시작했다**(true) · 시한(8초) 안에 안 왔다(false).
   * ★ 테이크 시계(장면)는 started 가 true 일 때만 돈다. start 이벤트·시한만 믿고 돌리면 마이크가 늦게 깬 판에서
   *   장면이 다 돌 때까지 소리 조각이 한 번도 안 와, 머리말만 든 빈 녹음(110바이트)이 나오고 디코딩이 깨져 «컷!»으로 버려졌다
   *   (2026-12-10 흐름 실측 — start() 뒤 start 이벤트 4.8초 · 같은 판 앞 테이크는 2.84초 중 0.48초만 담김). 예열 녹음(200ms)도
   *   머리말 352바이트뿐이라 마이크가 깼는지 확인해 주지 못했다 — 그래서 예열 대신 이 문을 둔다.
   * 조각 100ms · 비지 않은 조각이 둘 오면 «흐른다»(첫 조각엔 머리말이 섞인다). */
  function record() {
    const rec = new MediaRecorder(stream);
    const chunks = [];
    let flowing = null;
    const started = new Promise((ok) => {
      flowing = ok;
      setTimeout(() => ok(chunks.length >= 2), 8000);
    });
    const done = new Promise((ok) => {
      rec.ondataavailable = (e) => {
        if (!e.data || !e.data.size) return;
        chunks.push(e.data);
        if (chunks.length >= 2) flowing(true);
      };
      rec.onstop = () => ok(new Blob(chunks, { type: rec.mimeType || "audio/webm" }));
    });
    rec.start(100);
    return { stop: () => { if (rec.state !== "inactive") rec.stop(); }, done, started };
  }

  async function decodeBlob(blob) {
    try { return await decode(await blob.arrayBuffer()); } catch (e) { return null; }
  }

  /** 목소리가 난 구간(초) — 20ms 창 세기(RMS). 문턱은 «이 녹음 안의 말소리»에 맞춘다(작은 목소리도 같은 자로).
   *  - 말소리 = 가장 센 0.1초 · 바닥 소음 = 하위 5% · 문턱 = 바닥의 2배(말소리의 30%까지만)와 말소리의 10%(−20dB) 중 큰 쪽.
   *    30% 덮개 = 앞뒤 쉼이 없는 녹음은 하위 5%도 말이라 문턱이 말 속으로 올라가는 것을 막는다.
   *  - 말소리가 바닥의 4배가 안 되거나 아주 작으면 «말 없음»(null) · 80ms 보다 짧은 소리(달그락)는 말로 안 친다.
   *  잰 자리 = qa/timing.mjs(2026-12-10) — 고정 문턱 0.012 는 −20dB 목소리에서 말끝·말 전체를 놓쳤다. */
  function voiceSpan(buffer) {
    if (!buffer) return null;
    const d = buffer.getChannelData(0);
    const win = Math.max(1, Math.floor(buffer.sampleRate * 0.02));
    const rms = [];
    for (let i = 0; i + win <= d.length; i += win) {
      let s = 0;
      for (let j = i; j < i + win; j += 2) s += d[j] * d[j];
      rms.push(Math.sqrt(s / (win / 2)));
    }
    if (!rms.length) return null;
    const sorted = rms.slice().sort((a, b) => a - b);
    const floor = sorted[Math.floor((sorted.length - 1) * 0.05)], top = sorted.slice(-5).reduce((a, b) => a + b, 0) / Math.min(5, sorted.length);
    if (top < 0.0012 || top < floor * 4) return null;
    const thr = Math.max(Math.min(floor * 2, top * 0.3), top * 0.1, 0.0012);
    const GAP = 2, RUN = 4;   // 40ms 끊김은 한 덩이 · 80ms 부터 말
    let on = -1, off = -1;
    for (let i = 0; i < rms.length; i++) {
      if (rms[i] <= thr) continue;
      let j = i;
      for (let k = i + 1; k < rms.length && k - j <= GAP + 1; k++) if (rms[k] > thr) j = k;
      if (j - i + 1 >= RUN) { if (on < 0) on = i; off = j; }
      i = j;
    }
    if (on < 0) return null;
    return { on: on * 0.02, off: (off + 1) * 0.02 };
  }

  /** at = AudioContext 시각 */
  function play(buffer, at, offset = 0) {
    if (!buffer) return null;
    /* 로컬 무음 · 배포 유음(audio-env.js) — 로컬에서 들으려면 ?mute=0 */
    if (window.DGL_AUDIO && window.DGL_AUDIO.muted(false)) return null;
    const c = ac();
    const src = c.createBufferSource();
    src.buffer = buffer;
    src.connect(c.destination);
    src.start(Math.max(c.currentTime, at), Math.max(0, offset));
    live.add(src);
    src.onended = () => live.delete(src);
    return src;
  }

  function stopAll() {
    for (const s of live) { try { s.stop(); } catch (e) { /* 이미 끝남 */ } }
    live.clear();
  }

  // 원본과 길이를 유지해 입 모양·점수·저장 영상이 같은 시계로 돈다.
  function voice(input, effect) {
    if (!input || !["alien", "hamster"].includes(effect)) return input;
    const rate = input.sampleRate;
    const out = ac().createBuffer(input.numberOfChannels, input.length, rate);
    const hop = Math.round(rate * 0.035);
    for (let ch = 0; ch < input.numberOfChannels; ch++) {
      const x = input.getChannelData(ch), y = out.getChannelData(ch);
      for (let i = 0; i < x.length; i++) {
        if (effect === "alien") {
          // 링 변조에 원음을 조금 섞어 자음을 남긴다.
          y[i] = x[i] * (0.32 + 0.68 * Math.cos(2 * Math.PI * 72 * i / rate));
        } else {
          // 35ms 간격의 두 조각을 교차해 음높이만 올린다.
          const j = i % hop, w = 0.5 - 0.5 * Math.cos(Math.PI * j / hop);
          const a = i + Math.round((j - hop) * 0.42), b = i + Math.round(j * 0.42);
          y[i] = (x[a] || 0) * w + (x[b] || 0) * (1 - w);
        }
      }
    }
    return out;
  }

  return { voice, releaseMic, ac, loadGuide, dropGuides, peaks, ensureMic, record, level, decodeBlob, voiceSpan, play, stopAll, hasMic: () => !!(stream && stream.active), stream: () => stream };
})();
