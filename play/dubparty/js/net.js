"use strict";
/* 더빙 파티 — «친구 폰으로» 방 서버 통로(server/worker.js). 방 상태는 1초마다 읽고(폴링) 조용하면 뜸하게 · 안 보이면 멈춘다 · 녹음은 줄마다 올린다.
 * 주소 = CONFIG.roomApi · 시험은 ?api=<주소> 로 바꾼다. 서버 시각(state.now)으로 시계 차이를 재 시사를 같이 튼다. */
const Net = (() => {
  const API = ((["localhost", "127.0.0.1"].includes(location.hostname) && new URLSearchParams(location.search).get("api")) || CONFIG.roomApi).replace(/\/$/, "");
  let code = null, token = null, me = -1, st = null, skew = 0, timer = null, listener = null;
  let beat = 0, quiet = 0, gone = false, goneListener = null;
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
    if (token && j.err === "no-room") lost(true);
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
    quiet = changed ? 0 : quiet + 1;
    if (changed && listener) listener(st);
  }

  const clipBody = (clip) => ({ idx: CLIPS.indexOf(clip), roles: clip.roles.map((r) => r.id), lines: Object.fromEntries(clip.lines.map((l) => [l.id, l.role])) });

  async function enter(j) {
    code = j.code || code;
    token = j.token;
    me = j.me;
    gone = false; quiet = 0;
    poll(true);
    return j;
  }

  /* 다음 읽기까지(ms) — 10번 내리 그대로면 0.25초씩 늘린다. 상한은 시사 신호(+3초)를 놓치지 않는 선 */
  const gap = () => Math.min(st && st.phase === "rec" ? 2000 : 3000, 1000 + Math.max(0, quiet - 10) * 250);

  /** 폴링 켜기·끄기 — beat 가 바뀌면 날아가 있던 옛 요청은 다음 줄을 못 건다(고리 하나) */
  function poll(on, wait = 1000) {
    clearTimeout(timer);
    const my = ++beat;
    if (!on || !code || !token || gone || document.hidden) return;
    const tick = async () => {
      const t0 = Date.now();
      try {
        stats.polls++;
        const j = await ask(`${API}/v1/room/${code}`, {}, DEADLINE.poll, (r) => r.json());
        if (my !== beat) return;
        mark("poll", { v: j.state && j.state.v, err: j.err, ms: Date.now() - t0 });
        if (j.ok) take(j.state, t0);
        else if (j.err === "no-room") return lost(false);
      } catch (e) { mark("poll", { err: String(e).slice(0, 60), ms: Date.now() - t0 }); }
      if (my === beat) timer = setTimeout(tick, gap());
    };
    timer = setTimeout(tick, wait);
  }
  /* 화면이 안 보이면 멈추고, 돌아오면 바로 한 번 읽는다 */
  document.addEventListener("visibilitychange", () => { quiet = 0; poll(!document.hidden, 0); });

  /** 서버에 방이 없다(24시간 뒤 지움) — 폴링을 끝내고 화면에 알린다. byMe = 내가 누른 일의 답 */
  function lost(byMe) {
    gone = true;
    poll(false);
    if (goneListener) goneListener(byMe);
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
          if (e.code === "size" || e.code === "not-recording") { stats.uploadFails++; return null; }   // 다시 보내도 안 되는 녹음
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
    api: API, ask,
    api: API,
    create: (profile, clip) => call("POST", "/v1/room", { ...profile, clip: clipBody(clip) }).then(enter),
    join: (c, profile) => { code = c; return call("POST", `/v1/room/${c}/join`, { ...profile, key: keyFor(c) }).then(enter); },
    act: (verb, body = {}) => call("POST", `/v1/room/${code}/${verb}`, body),
    setClip: (clip) => call("POST", `/v1/room/${code}/clip`, { clip: clipBody(clip) }),
    upload, getTake,
    flush: () => Promise.all([...pending]),
    leave() { poll(false); joinKey = joinCode = null; code = token = st = null; me = -1; gone = false; },
    onState(fn) { listener = fn; },
    onGone(fn) { goneListener = fn; },
    get gone() { return gone; },
    serverNow: () => Date.now() + skew,
    get code() { return code; },
    get me() { return me; },
    get state() { return st; },
    stats, mark,
  };
})();
