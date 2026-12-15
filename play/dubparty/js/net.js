"use strict";
/* 더빙 파티 — «친구 폰으로» 방 서버 통로(server/worker.js). 방 상태는 1초마다 읽는다(폴링) · 녹음은 줄마다 올린다.
 * 주소 = CONFIG.roomApi · 시험은 ?api=<주소> 로 바꾼다. 서버 시각(state.now)으로 시계 차이를 재 시사를 같이 튼다. */
const Net = (() => {
  const API = ((["localhost", "127.0.0.1"].includes(location.hostname) && new URLSearchParams(location.search).get("api")) || CONFIG.roomApi).replace(/\/$/, "");
  let code = null, token = null, me = -1, st = null, skew = 0, timer = null, listener = null;
  const pending = new Set();
  const stats = { uploads: 0, uploadFails: 0, downloads: 0, downloadFails: 0, polls: 0 };
  window.__dpNet = stats;   // 자율 QA(qa/room-flow.mjs)가 읽는다
  /* 흐름 기록(최근 300) — 시각(ms)·종류·방 상태 버전. 멈춤을 숫자로 가르는 데 쓴다(qa/room-flow.mjs 가 실패 때 덤프) */
  const trace = (window.__dpTrace = []);
  const mark = (k, o) => { trace.push({ t: Date.now(), k, ...o }); if (trace.length > 300) trace.shift(); };

  /* 요청마다 시한(본문 읽기까지) — 답이 영영 안 오는 요청 하나가 그 폰을 멈추지 않게. 넘으면 끊고 err "slow" 로 던진다 */
  const DEADLINE = { poll: 5000, act: 8000, media: 20000 };
  async function ask(url, o, ms, read) {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), ms);
    try { return await read(await fetch(url, { ...o, cache: "no-store", signal: ac.signal })); }
    catch (e) { if (ac.signal.aborted) { const x = new Error("slow"); x.code = "slow"; throw x; } throw e; }
    finally { clearTimeout(t); }
  }
  /* 입장 열쇠 — 답을 못 받고 다시 들어가도 서버가 같은 사람으로 알아본다(자리 둘 차지 금지) */
  let joinKey = null, joinCode = null;
  const keyFor = (c) => {
    if (joinCode !== c || !joinKey) { joinCode = c; joinKey = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join(""); }
    return joinKey;
  };

  async function call(method, path, body, raw) {
    const t0 = Date.now();
    const headers = token ? { "x-dp-token": token } : {};
    if (body && !raw) headers["content-type"] = "application/json";
    mark("req", { path: method + " " + path.replace(/^\/v1\/room\/\w+/, "") });
    const [res, j] = await ask(API + path, { method, headers, body: raw ? body : body ? JSON.stringify(body) : undefined }, raw ? DEADLINE.media : DEADLINE.act,
      async (r) => { const t = await r.text(); try { return [r, JSON.parse(t)]; } catch (e) { return [r, { ok: false, err: "net" }]; } });
    if (j.state) take(j.state, t0);
    mark("res", { path: method + " " + path.replace(/^\/v1\/room\/\w+/, ""), status: res.status, ok: !!j.ok, err: j.err, v: j.state && j.state.v, ms: Date.now() - t0 });
    if (!res.ok || !j.ok) { const e = new Error(j.err || "net"); e.code = j.err; throw e; }
    return j;
  }

  /** 새 방 상태 — 시계 차이(서버 − 내 시계)를 왕복 가운데로 잰다 */
  function take(s, t0) {
    if (t0) skew = s.now - (t0 + Date.now()) / 2;
    const changed = !st || st.v !== s.v || st.round !== s.round;
    if (changed) mark("state", { v: s.v, phase: s.phase, voted: s.voted });
    st = s;
    if (changed && listener) listener(st);
  }

  const clipBody = (clip) => ({ idx: CLIPS.indexOf(clip), roles: clip.roles.map((r) => r.id), lines: Object.fromEntries(clip.lines.map((l) => [l.id, l.role])) });

  async function enter(j) {
    code = j.code || code;
    token = j.token;
    me = j.me;
    poll(true);
    return j;
  }

  function poll(on) {
    clearTimeout(timer);
    if (!on || !code) return;
    const tick = async () => {
      const t0 = Date.now();
      try { stats.polls++; const j = await ask(`${API}/v1/room/${code}`, {}, DEADLINE.poll, (r) => r.json()); if (code && j.ok) take(j.state, t0); mark("poll", { v: j.state && j.state.v, ms: Date.now() - t0 }); } catch (e) { mark("poll", { err: String(e).slice(0, 60), ms: Date.now() - t0 }); }
      if (code) timer = setTimeout(tick, 1000);
    };
    timer = setTimeout(tick, 1000);
  }

  /** 녹음 한 줄 올리기 — 실패하면 1초 쉬고 두 번 더 */
  function upload(lineId, blob, recAt, score) {
    const job = (async () => {
      for (let i = 0; i < 3; i++) {
        try {
          await call("PUT", `/v1/room/${code}/take/${encodeURIComponent(lineId)}?recAt=${recAt.toFixed(3)}&score=${score.toFixed(3)}`, blob, true);
          stats.uploads++;
          return true;
        } catch (e) {
          if (e.code === "size" || e.code === "not-recording") break;
          await new Promise((r) => setTimeout(r, 1000));
        }
      }
      stats.uploadFails++;
      return false;
    })();
    pending.add(job);
    job.finally(() => pending.delete(job));
    return job;
  }

  async function getTake(i, lineId) {
    for (let k = 0; k < 3; k++) {
      try {
        const b = await ask(`${API}/v1/room/${code}/take/${i}/${encodeURIComponent(lineId)}`, {}, DEADLINE.media, (r) => (r.ok ? r.blob() : null));
        if (b) { stats.downloads++; return b; }
      } catch (e) { /* 다시 */ }
      await new Promise((r) => setTimeout(r, 800));
    }
    stats.downloadFails++;
    return null;
  }

  return {
    api: API,
    create: (profile, clip) => call("POST", "/v1/room", { ...profile, clip: clipBody(clip) }).then(enter),
    join: (c, profile) => { code = c; return call("POST", `/v1/room/${c}/join`, { ...profile, key: keyFor(c) }).then(enter); },
    act: (verb, body = {}) => call("POST", `/v1/room/${code}/${verb}`, body),
    setClip: (clip) => call("POST", `/v1/room/${code}/clip`, { clip: clipBody(clip) }),
    upload, getTake,
    flush: () => Promise.all([...pending]),
    leave() { poll(false); joinKey = joinCode = null; code = token = st = null; me = -1; },
    onState(fn) { listener = fn; },
    serverNow: () => Date.now() + skew,
    get code() { return code; },
    get me() { return me; },
    get state() { return st; },
    stats, mark,
  };
})();
