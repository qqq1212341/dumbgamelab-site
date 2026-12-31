"use strict";
/* 더빙 파티 — 내 장면(1단계): 손님 영상으로 만든 장면을 이 폰(IndexedDB)에만 둔다. 기기 밖으로 안 나간다 · 공개 목록·올리기 없음.
 * meta  = 목록이 바로 읽는 가벼운 줄(제목·배역·대사 시각·대표 그림) · media = 영상 원본 + 원래 소리(15초 모노 PCM). 장면을 열 때만 media 를 읽는다.
 * ★ 저장소는 dubs.js 와 따로 연다(dubparty-my) — 같은 저장소 판 번호를 올리면 OTA 되돌리기 때 옛 코드가 내 더빙을 못 연다.
 * ★ 대사 구간 끄기 = 재생 음량이 아니라 PCM 을 0 으로 지운 «바탕 소리»(clip.bed) 한 장 — 시사·저장 영상·미리 듣기가 같은 소리를 쓴다.
 * 게임 쪽 모양 = CLIPS 의 클립과 같다(my:true · 컷 하나 · cut.vid 는 영상 이름 · cut.from = 원본에서 시작하는 초 · cut.sync = 소리와 맞춘다). */
const MyClips = (() => {
  const BUILD_IOS = 18;     // iOS 는 «비디오 찍기»에 카메라 문구가 든 빌드부터 — 없는 빌드에서 누르면 앱이 죽는다(app/scripts/configure-mic.cjs)
  const BUILD_ANDROID = 24; // 안드 «지금 찍기»는 카메라 앱 질의(<queries>)가 든 빌드부터 — 없는 빌드는 Capacitor 가 말없이 선택기로 넘긴다
  const FADE = 0.012, BGM = 0.1;
  let list = [], dbp = null, opened = null, able = true, camera = false;

  function db() {
    if (!dbp) dbp = new Promise((ok, no) => {
      const r = indexedDB.open("dubparty-my", 1);
      r.onupgradeneeded = () => { r.result.createObjectStore("meta", { keyPath: "id" }); r.result.createObjectStore("media", { keyPath: "id" }); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => { dbp = null; no(r.error); };
    });
    return dbp;
  }
  async function tx(names, mode, fn) {
    const t = (await db()).transaction(names, mode);
    const req = fn((n) => t.objectStore(n));
    return new Promise((ok, no) => { t.oncomplete = () => ok(req && req.result); t.onerror = t.onabort = () => no(t.error); });
  }

  async function load() {
    try { list = (await tx(["meta"], "readonly", (s) => s("meta").getAll())).sort((a, b) => b.made - a.made); } catch (e) { list = []; }
    list.forEach(stills);
    try {
      const C = window.Capacitor;
      const on = C && C.getPlatform ? C.getPlatform() : "web";
      if (on === "ios") able = +(await C.Plugins.App.getInfo()).build >= BUILD_IOS;
      else camera = on === "android" ? +(await C.Plugins.App.getInfo()).build >= BUILD_ANDROID : /Android/i.test(navigator.userAgent);
    } catch (e) { const c = window.Capacitor; if (c && c.getPlatform && c.getPlatform() === "ios") able = false; }
  }
  /** 대표 그림을 그림 이름으로 읽히게 — IMG(이름) 이 그대로 통한다 */
  function stills(m) { m.stills.forEach((s, i) => { LOCAL_MEDIA[`${m.id}-${i}`] = s.src; }); }

  const role = (m, id) => {
    const at = m.lines.find((l) => l.role === id), n = at ? m.stills.findIndex((s) => s.line === at.id) : -1;
    const name = __t("배역 {0}", id.slice(1));
    return { id, name, short: name, portrait: { img: `${m.id}-${Math.max(0, n)}`, x: 50, y: 30 } };
  };
  /** 저장된 줄 → 게임이 읽는 클립 */
  function clipOf(m) {
    const lines = m.lines.slice().sort((a, b) => a.start - b.start);
    return {
      my: true, id: m.id, title: m.title, named: !!m.named, dur: m.dur, tall: m.h > m.w,
      roles: ["r1", "r2"].filter((id) => lines.some((l) => l.role === id)).map((id) => role(m, id)),
      lines: lines.map((l) => ({ ...l })),
      cuts: [{ t: 0, img: `${m.id}-0`, vid: m.id, from: m.from, sync: true }],
      stills: m.stills.map((s, i) => ({ t: s.t, img: `${m.id}-${i}` })),
    };
  }

  /** 원래 소리에서 대사 구간을 지운다(끝은 12ms 로 눕혀 딱 소리 없이) · 켜면 게임 배경음을 얇게 깐다 */
  function bed(pcm, rate, dur, lines, music) {
    const n = Math.max(1, Math.ceil(dur * rate)), out = AudioKit.ac().createBuffer(1, n, rate), y = out.getChannelData(0);
    if (pcm) y.set(pcm.subarray(0, n));
    const f = Math.round(FADE * rate);
    for (const l of lines) {
      const a = Math.max(0, Math.floor(l.start * rate)), b = Math.min(n, Math.ceil(l.end * rate));
      for (let k = 1; k <= f; k++) { if (a - k >= 0) y[a - k] *= k / f; if (b - 1 + k < n) y[b - 1 + k] *= k / f; }
      y.fill(0, a, b);
    }
    if (music) {
      const m = music.getChannelData(0), step = music.sampleRate / rate;
      for (let i = 0; i < n; i++) y[i] += m[Math.floor(i * step) % m.length] * BGM * Math.min(1, i / f, (n - i) / (rate * 0.4));
    }
    return out;
  }

  /** 클립에 소리를 붙인다 — 저장 전(만드는 중)에도 같은 길 */
  async function sound(clip, media, music) {
    clip.pcm = media.pcm ? new Float32Array(media.pcm) : null;
    clip.rate = media.rate || 48000;
    clip.bed = bed(clip.pcm, clip.rate, clip.dur, clip.lines, music ? await Sound.load("show") : null);
    return clip;
  }
  function hold(id, blob) {
    if (opened && opened.url) { const old = opened.url; setTimeout(() => URL.revokeObjectURL(old), 3000); delete LOCAL_MEDIA["v:" + opened.id]; }
    opened = { id, url: URL.createObjectURL(blob) };
    LOCAL_MEDIA["v:" + id] = opened.url;
  }

  const temp = {};   // 저장소에 못 넣은 장면(공간 부족) — 이번에만
  /** 장면을 연다 → 바로 녹음할 수 있는 클립 · 못 읽으면 null */
  async function open(id) {
    const m = get(id);
    if (!m) return null;
    let media = temp[id];
    try { media = media || await tx(["media"], "readonly", (s) => s("media").get(id)); } catch (e) { /* 아래 */ }
    if (!media) return null;
    hold(id, new Blob([media.video], { type: media.type }));
    opened.clip = await sound(clipOf(m), media, m.bgm);
    return opened.clip;
  }

  /** 새 장면 — 저장이 막히면(공간 부족) 이번 실행에서만 쓴다 → false */
  async function create(m, media) {
    list = [m, ...list];
    stills(m);
    try {
      await tx(["meta", "media"], "readwrite", (s) => { s("media").put({ id: m.id, ...media }); s("meta").put(m); });
      return true;
    } catch (e) { temp[m.id] = media; return false; }
  }
  async function put(m) {
    stills(m);
    if (temp[m.id]) return;
    try { await tx(["meta"], "readwrite", (s) => s("meta").put(m)); } catch (e) { /* 이번 실행에는 남아 있다 */ }
  }
  async function remove(id) {
    list = list.filter((m) => m.id !== id);
    delete temp[id];
    for (const k of Object.keys(LOCAL_MEDIA)) if (k.startsWith(id + "-")) delete LOCAL_MEDIA[k];
    await Promise.all(Dubs.list.filter((d) => d.clip === id).map((d) => Dubs.remove(d.id)));
    try { await tx(["meta", "media"], "readwrite", (s) => { s("meta").delete(id); s("media").delete(id); }); } catch (e) { /* 다음에 켤 때 다시 보인다 */ }
  }

  /** 남이 올린 장면 — 저장하지 않고 이번 판에만 연다 */
  async function guest(r, blob, poster) {
    const m = { id: "pub" + r.id, title: __t("손님 장면"), dur: r.dur, w: r.w, h: r.h, from: 0, stills: [{ t: 0, src: poster }], lines: r.lines.map(([k, a, b], i) => ({ id: `l${i + 1}`, role: `r${k}`, start: a, end: Math.min(b, r.dur), text: "" })) };
    const heard = await AudioKit.decodeBlob(blob);
    stills(m);
    hold(m.id, blob);
    opened.clip = await sound({ ...clipOf(m), pub: r.id }, { pcm: heard && heard.getChannelData(0).slice().buffer, rate: heard && heard.sampleRate }, !heard);
    return opened.clip;
  }

  const get = (id) => list.find((m) => m.id === id);
  /** 그 대사의 원래 소리 — 녹음실 «원음 듣기»·말한 구간 재기. 원래 소리가 없는 영상이면 null */
  function guide(clipId, lineId) {
    const c = opened && opened.clip, l = c && c.id === clipId && c.pcm && c.lines.find((x) => x.id === lineId);
    if (!l) return null;
    const part = c.pcm.subarray(Math.floor(l.start * c.rate), Math.ceil(l.end * c.rate));
    if (part.length < 2) return null;
    const b = AudioKit.ac().createBuffer(1, part.length, c.rate);
    b.getChannelData(0).set(part);
    return b;
  }
  return { load, open, guest, create, put, remove, get, guide, clipOf, bed, sound, hold, able: () => able, camera: () => camera, get list() { return list; } };
})();

/** 번호로 클립 찾기 — 우리 장면 먼저, 없으면 내 장면 */
const clipById = (id) => CLIPS.find((c) => c.id === id) || (MyClips.get(id) ? MyClips.clipOf(MyClips.get(id)) : null);
/** 계측에 적는 이름 — 내 장면은 전부 «mine» 하나(번호·제목·대사는 보내지 않는다) */
const clipTag = (clip) => (clip ? (clip.pub ? "public" : clip.my ? "mine" : clip.id) : undefined);
