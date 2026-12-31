"use strict";
/* 더빙 파티 — 손님 영상 읽기. 전부 이 폰 안에서(서버 0).
 * 원본을 그대로 둔다(자르기는 시작 초만 적는다) — 40MB 까지는 고르자마자 메모리로 읽고, 150MB 까지는 파일째 저장소에 넣는다.
 * 더 크거나 못 읽는 파일이면 고른 구간만 한 번 돌려 작은 영상으로 다시 담는다(구간 길이만큼 걸린다).
 * 소리 = 그 구간의 소리 조각만 꺼낸다(my-mp4.js). 모르는 꼴이면 통째로 풀어 자르고, 그것도 안 되면 구간을 한 번 돌려 받아 적는다.
 * 회전 표시(세로로 찍은 영상)는 <video> 가 세워 주므로 크기는 늘 videoWidth·videoHeight 로만 읽는다. */
const MyMedia = (() => {
  const KEEP = 40 * 1024 * 1024, HOLD = 150 * 1024 * 1024, LONG = 240, SIDE = 1280;
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  /** 이벤트 하나를 기다린다 — 안 오면 false */
  const once = (el, name, ms) => new Promise((ok) => {
    const done = (v) => { clearTimeout(t); el.removeEventListener(name, yes); el.removeEventListener("error", no); ok(v); };
    const yes = () => done(true), no = () => done(false), t = setTimeout(no, ms);
    el.addEventListener(name, yes); el.addEventListener("error", no);
  });

  function player(url, muted = true) {
    const v = document.createElement("video");
    v.muted = muted; v.playsInline = true; v.preload = "auto";
    v.setAttribute("playsinline", "");
    v.src = url;
    v.load();
    return v;
  }
  /** 그림이 실제로 풀리나 + 길이 → { w, h, dur } · 못 여는 영상이면 null */
  async function probe(v) {
    if (v.readyState < 2 && !await once(v, "loadeddata", 10000)) return null;
    if (!v.videoWidth) return null;
    if (!Number.isFinite(v.duration)) {   // 길이를 안 적은 영상 — 끝으로 감아 알아낸다
      v.currentTime = 1e7;
      await once(v, "durationchange", 3000);
      if (!Number.isFinite(v.duration)) return null;
      await seek(v, 0);
    }
    return v.duration > 0.8 ? { w: v.videoWidth, h: v.videoHeight, dur: v.duration } : null;
  }
  async function seek(v, t) {
    if (Math.abs(v.currentTime - t) < 0.001 && v.readyState >= 2) return true;
    const p = once(v, "seeked", 2500);
    v.currentTime = t;
    return p;
  }
  /** 지금 화면 한 장 */
  function frame(v, side = 480) {
    const s = Math.min(1, side / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement("canvas");
    c.width = Math.max(2, Math.round(v.videoWidth * s)); c.height = Math.max(2, Math.round(v.videoHeight * s));
    c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.8);
  }

  function mono(buffer, from, len) {
    const r = buffer.sampleRate, a = Math.floor(from * r), n = Math.ceil(len * r), out = new Float32Array(n);
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const x = buffer.getChannelData(ch);
      for (let i = 0; i < n; i++) out[i] += (x[a + i] || 0) / buffer.numberOfChannels;
    }
    return out;
  }
  /** 소리 길이 있는 영상인가 — 모르면 undefined */
  function hasSound(v) {
    if (v.audioTracks) return v.audioTracks.length > 0;
    if (typeof v.webkitAudioDecodedByteCount === "number" && v.currentTime > 0.3) return v.webkitAudioDecodedByteCount > 0;
    return undefined;
  }

  /** 구간을 한 번 돌리며 받아 적는다 — pic 이면 그림도 작은 영상으로 */
  async function shoot({ url, from, len, pic, alive, onProgress }) {
    const v = player(url, false), c = AudioKit.ac(), dest = c.createMediaStreamDestination();
    let raf = 0, src = null;
    try {
      if (!await probe(v) || !await seek(v, from)) return null;
      src = c.createMediaElementSource(v);
      src.connect(dest);   // 스피커엔 안 잇는다 — 담는 동안 조용하다
      const s = Math.min(1, SIDE / Math.max(v.videoWidth, v.videoHeight)), cv = document.createElement("canvas");
      cv.width = Math.round(v.videoWidth * s / 2) * 2; cv.height = Math.round(v.videoHeight * s / 2) * 2;
      const g = cv.getContext("2d");
      g.drawImage(v, 0, 0, cv.width, cv.height);
      const tape = (stream, opt) => {
        const rec = new MediaRecorder(stream, opt), bits = [];
        rec.ondataavailable = (e) => { if (e.data && e.data.size) bits.push(e.data); };
        const done = new Promise((ok) => { rec.onstop = () => ok(new Blob(bits, { type: rec.mimeType })); });
        return { start: () => rec.start(200), stop: () => { if (rec.state !== "inactive") rec.stop(); return done; } };
      };
      const type = Export.mime();
      const A = tape(dest.stream), V = pic ? tape(cv.captureStream(30), { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 4000000 }) : null;
      A.start();
      await v.play();
      if (V) V.start();
      const end = Math.min(from + len, v.duration);
      const ok = await new Promise((ok) => {
        let last = -1, still = performance.now();
        const step = (now) => {
          if (!alive()) return ok(false);
          if (v.currentTime !== last) { last = v.currentTime; still = now; }
          else if (now - still > 6000) return ok(false);   // 멈춰 버린 영상
          if (V) g.drawImage(v, 0, 0, cv.width, cv.height);
          onProgress(Math.min(1, (v.currentTime - from) / len));
          if (v.currentTime >= end - 0.02 || v.ended) return ok(true);
          raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      });
      const [sound, film] = await Promise.all([A.stop(), V ? V.stop() : null]);
      if (!ok || (V && !film.size)) return null;
      /* 받아 적기는 조금 늦게 시작한다 — 끝을 맞추고 앞을 채운다 */
      const heard = await AudioKit.decodeBlob(sound);
      let pcm = null, rate = 48000;
      if (heard) { rate = heard.sampleRate; pcm = mono(heard, heard.duration - (v.currentTime - from), len); }
      return { film, pcm, rate };
    } finally {
      cancelAnimationFrame(raf);
      v.pause();
      if (src) src.disconnect();
      v.removeAttribute("src"); v.load();
    }
  }

  /** 고르자마자 읽어 둔다 — 사진 선택기가 준 파일은 나중에 읽으면 NotReadableError 로 막히는 폰이 있다(12-29 실측 60명 중 5명). 못 읽으면 null */
  const grab = (file) => (file.size <= KEEP ? file.arrayBuffer().catch(() => null) : Promise.resolve(null));

  /** 고른 구간 → 저장할 것 { video, type, from, pcm, rate } · 실패 null. raw = grab 의 약속 */
  async function prep({ file, raw, url, watched, from, len, dur, alive, onProgress }) {
    const bytes = await raw, type = file.type || "video/mp4", src = bytes ? new Blob([bytes], { type }) : file;
    /* 파일 읽기가 막힌 폰(NotReadableError)이라도 화면엔 돌고 있다 — 못 읽으면 고른 구간을 한 번 돌려 담는다 */
    const readable = !!bytes || await file.slice(0, 16).arrayBuffer().then(() => true, () => false);
    let heard = hasSound(watched) === false ? { pcm: null, rate: 48000 } : await MyMp4.sound(src, from, len).catch(() => null);
    if (!heard && bytes && dur <= LONG && alive()) {
      const all = await AudioKit.decodeBlob(src);
      if (all) heard = { pcm: mono(all, from, len), rate: all.sampleRate };
    }
    if (!alive()) return null;
    const keep = bytes || (readable && heard && file.size <= HOLD ? file : null);   // 소리를 꺼냈다 = 읽히는 파일이다
    if (keep && heard) return box(keep, type, from, heard.pcm, heard.rate);
    const shot = await shoot({ url, from, len, pic: !keep, alive, onProgress });
    if (!alive()) return null;
    if (keep) return box(keep, type, from, shot && shot.pcm, shot ? shot.rate : 48000);   // 소리만 못 받았으면 소리 없는 장면
    return shot && box(await shot.film.arrayBuffer(), shot.film.type, 0, shot.pcm, shot.rate);
  }
  /** 공개용으로 작게 굽는다 — 긴 변 960 · mp4 만(서버가 그것만 받는다) · 대사 글·더빙 없이 영상과 원래 소리만. 못 구우면 null */
  async function pack(clip, { alive, onProgress }) {   // 소리 64kbps 는 AAC 녹화기가 오류로 멈춘다(12-23 실측) — 96 밑으로 내리지 않는다
    const type = ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4;codecs=avc1,mp4a", "video/mp4"].find((m) => window.MediaRecorder && !Export.badMp4() && MediaRecorder.isTypeSupported(m));
    const v = player(LOCAL_MEDIA["v:" + clip.id]), from = clip.cuts[0].from, c = AudioKit.ac(), dest = c.createMediaStreamDestination();
    let src = null;
    try {
      if (!type || !await probe(v)) return null;
      const s = Math.min(1, 960 / Math.max(v.videoWidth, v.videoHeight)), cv = document.createElement("canvas");
      cv.width = Math.round(v.videoWidth * s / 2) * 2; cv.height = Math.round(v.videoHeight * s / 2) * 2;
      const g = cv.getContext("2d"), early = await ExportMy.roll(v, from);
      g.drawImage(v, 0, 0, cv.width, cv.height);
      const rec = new MediaRecorder(new MediaStream([...cv.captureStream(24).getVideoTracks(), ...(clip.pcm ? dest.stream.getAudioTracks() : [])]), { mimeType: type, videoBitsPerSecond: 1100000, audioBitsPerSecond: 96000 }), bits = [];
      rec.ondataavailable = (e) => { if (e.data && e.data.size) bits.push(e.data); };
      const done = new Promise((ok) => { rec.onstop = () => ok(new Blob(bits, { type: "video/mp4" })); });
      if (clip.pcm) { const b = c.createBuffer(1, clip.pcm.length, clip.rate); b.getChannelData(0).set(clip.pcm); src = c.createBufferSource(); src.buffer = b; src.connect(dest); src.start(0, early); }
      const t0 = performance.now() - early * 1000;
      rec.start(500);
      const ok = await new Promise((ok) => { const step = () => { const t = (performance.now() - t0) / 1000; if (!alive()) return ok(false); g.drawImage(v, 0, 0, cv.width, cv.height); onProgress(Math.min(1, t / clip.dur)); if (t >= clip.dur) return ok(true); requestAnimationFrame(step); }; step(); });
      rec.stop();
      const file = await done;
      return ok && file.size > 1000 ? file : null;
    } finally { if (src) try { src.stop(); } catch (e) { /* 끝남 */ } v.pause(); v.removeAttribute("src"); v.load(); }
  }
  /* 거의 안 들리는 소리(−60dB 아래)는 없는 것으로 — 무음 영상의 «원음»을 만들지 않는다 */
  function box(video, type, from, pcm, rate) {
    let top = 0;
    if (pcm) for (let i = 0; i < pcm.length; i += 7) top = Math.max(top, Math.abs(pcm[i]));
    return { video, type, from, pcm: top > 0.001 ? pcm.buffer : null, rate };
  }
  return { player, probe, seek, frame, mono, grab, prep, pack, wait };
})();
