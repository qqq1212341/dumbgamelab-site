"use strict";
/* 더빙 파티 — 손님 장면(2단계): 손님이 만든 장면을 공개 목록에 올리고, 남의 장면을 골라 바로 더빙한다. 서버 = scenes-server/(기본 꺼짐 — 꺼져 있으면 이 화면들은 아예 안 보인다).
 * 올리는 것 = 작게 줄인 영상 + 배역 번호·대사 시각뿐. 더빙한 목소리·결과 영상·대사 글·장면 이름·파일 이름은 안 보낸다.
 * 스토어 요구(애플 1.2 · 구글 이용자 콘텐츠): 올리기 전 규칙 동의 · 검사 뒤 공개 · 카드마다 신고·만든 사람 안 보기 · 내 장면 내리기 · 연락처. */
const Scenes = (() => {
  const base = () => CONFIG.scenesApi;
  const KEY = new URLSearchParams(location.search).get("scenesTry") || "";   // 운영이 잠깐 여는 시험 표(손님에겐 꺼져 있을 때)
  const REASONS = () => [[1, __t("불쾌해요")], [2, __t("폭력적이거나 위험해요")], [5, __t("아이가 위험해요")], [3, __t("내 영상을 가져갔어요")], [4, __t("광고예요")]];
  const store = () => (state.pub = state.pub || { me: "", rules: 0, map: {}, skip: [], hide: [] });
  const me = () => { const s = store(); if (!s.me) { s.me = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join(""); saveState(); } return s.me; };
  const track = (n, p) => funnelTrack("scene_" + n, p);
  const btn = (act, text, color, icon = "", extra = "") => `<button class="btn btn-${color}" data-act="${act}" ${extra}>${icon ? UI.icon(icon) : ""}<span>${UI.esc(text)}</span></button>`;
  let conf = { on: false }, rows = [], next = null, sort = "week", all = false, asked = 0, failed = false;

  async function api(path, body, ms = 15000, q = {}) {
    const u = new URL(base() + "/" + path);
    if (KEY) q = { ...q, t: KEY };
    for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v);
    const r = await fetch(u, { method: body === undefined ? "GET" : "POST", body: body instanceof Blob ? body : body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(ms), referrerPolicy: "no-referrer" });
    const j = await r.json();
    if (!j.ok) { const e = new Error(j.err || "net"); e.code = j.err; throw e; }
    return j;
  }
  const media = (kind, id) => `${base()}/${kind}/${id}${KEY ? "?t=" + KEY : ""}`;
  const visible = () => rows.filter((r) => !store().skip.includes(r.by) && !store().hide.includes(r.id));

  /** 켤 때 한 번(부팅을 막지 않는다) — 서버가 꺼져 있으면 여기서 끝 */
  async function init() {
    if (!base()) return;
    try { conf = await api("config", undefined, 6000); } catch (e) { conf = { on: false }; }
    if (!conf.on) return;
    await load();
    if (UI.root().dataset.screen === "home") Hub.back();
  }
  async function load(more) {
    const turn = ++asked;
    try {
      const j = await api("list", undefined, 8000, { sort, lang: all ? "" : LANG, before: more && next ? next : 0 });
      if (turn !== asked) return;
      rows = more ? [...rows, ...j.rows] : j.rows; next = j.next; failed = false;
      if (!more && !rows.length && sort === "week") { sort = "new"; return load(); }   // 이번 주 더빙이 아직 없으면 최신부터
      if (!more && !rows.length && !all) { all = true; return load(); }                // 내 언어 장면이 없으면 모든 언어
    } catch (e) { if (turn === asked) failed = true; }
  }

  const card = (r) => `<div class="sc-card"><button class="sc-play" data-act="scplay" data-id="${r.id}"><span class="sc-art"><img src="${media("p", r.id)}" alt="" loading="lazy"></span>
      <span class="sc-meta"><span class="chip">${UI.icon("clock")}${UI.fmt(r.dur)}</span>${r.dubs ? `<span class="chip">${UI.icon("mic")}${Number(r.dubs).toLocaleString("ko-KR")}</span>` : ""}</span></button>
    <button class="sc-more" data-act="scmenu" data-id="${r.id}">${__t("신고")}</button></div>`;
  /** 발견 탭 위쪽 */
  function board() {
    if (!conf.on) return "";
    const list = visible(), tab = (act, on, text) => `<button class="chip chip-btn" data-act="${act}" aria-pressed="${on}">${text}</button>`;
    return `<section class="week sc-board"><div class="week-head"><b>${__t("손님 장면")}</b></div>
      <div class="sc-tabs">${tab("scweek", sort === "week", __t("이번 주 인기"))}${tab("scnew", sort === "new", __t("최신순"))}${tab("scall", all, __t("모든 언어"))}</div>
      ${list.length ? `<div class="sc-grid">${list.map(card).join("")}</div>${next ? btn("scnext", __t("더 보기"), "ghost") : ""}` : `<div class="relay-note">${failed ? __t("연결이 안 돼요. 잠시 후 다시 시도해 주세요.") : __t("아직 없어요. 첫 장면을 올려 보세요!")}</div>${failed ? btn("scretry", __t("다시 시도"), "blue") : ""}`}</section>`;
  }
  /** 홈 — 가로 한 줄 */
  function rail() {
    const list = conf.on ? visible().slice(0, 8) : [];
    return list.length ? `<section class="week"><div class="week-head"><b>${__t("손님 장면")}</b><button data-act="scopen">${__t("전체 보기")}${UI.icon("next")}</button></div><div class="week-row">${list.map((r) => `<button class="week-clip" data-act="scplay" data-id="${r.id}"><span class="week-thumb"><img src="${media("p", r.id)}" alt=""></span>${r.dubs ? `<b class="sc-count">${UI.icon("mic")}${r.dubs}</b>` : ""}</button>`).join("")}</div></section>` : "";
  }
  const again = async (more) => { const here = UI.token(); await load(more); if (UI.token() === here) Hub.open("discover"); };
  const acts = {
    scplay: (el) => play(el.dataset.id), scmenu: (el) => menu(el.dataset.id), scopen: () => Hub.open("discover"),
    scweek: () => { sort = "week"; again(); }, scnew: () => { sort = "new"; again(); }, scall: () => { all = !all; again(); }, scnext: () => again(true), scretry: () => again(),
  };

  /** 한 번 눌러 바로 녹음실 */
  let busy = false;
  async function play(id) {
    const r = rows.find((x) => x.id === id), here = UI.token();
    if (!r || busy) return;
    busy = true;
    UI.toast(__t("잠시만요"));
    AudioKit.ac();
    try {
      const res = await fetch(media("v", id), { signal: AbortSignal.timeout(25000), referrerPolicy: "no-referrer" });
      if (!res.ok) throw new Error("gone");
      const clip = await MyClips.guest(r, await res.blob(), media("p", id));
      if (UI.token() !== here) return;
      track("play", { place: sort });
      Party.create("solo");
      Game.pickClip(clip);
    } catch (e) { if (UI.token() === here) { if (e.message === "gone") { rows = rows.filter((x) => x.id !== id); Hub.back(); } UI.toast(__t("연결이 안 돼요. 잠시 후 다시 시도해 주세요.")); } }
    finally { busy = false; }
  }
  /** 시사까지 끝냈다 — 서버가 기기당 한 번만 센다 */
  function dubbed(id) { track("dub", {}); api("dub/" + id, { player: me() }).then((j) => { const r = rows.find((x) => x.id === id); if (r) r.dubs = j.dubs; }).catch(() => {}); }

  /** 신고 · 만든 사람 안 보기 */
  function menu(id) {
    const r = rows.find((x) => x.id === id);
    if (!r) return;
    const s = store(), away = () => { saveState(); Hub.open("discover"); };
    UI.show("scene-menu", `${UI.plaque(__t("무엇이 문제인가요?"))}
      <div class="my-body sc-menu"><div class="my-view gm-panel"><img class="my-still" src="${media("p", id)}" alt=""></div>
        ${REASONS().map(([n, text]) => btn("report", text, "blue", "", `data-n="${n}"`)).join("")}
        ${btn("skip", __t("이 사람 장면 안 보기"), "ghost")}
        <a class="sc-mail" href="mailto:${conf.mail}?subject=DubParty%20${id}">${conf.mail}</a></div>
      <footer class="foot">${btn("back", __t("뒤로"), "ghost")}</footer>`, {
      back: () => Hub.open("discover"),
      skip: () => { s.skip = [...s.skip, r.by].slice(-300); track("block", {}); UI.toast(__t("이제 안 보여요")); away(); },
      report: async (el) => {
        if (el.dataset.busy) return;
        el.dataset.busy = 1;
        const here = UI.token();
        try { await api("report/" + id, { player: me(), reason: +el.dataset.n }); }
        catch (e) { if (e.code !== "none") { delete el.dataset.busy; if (UI.token() === here) UI.toast(__t("연결이 안 돼요. 잠시 후 다시 시도해 주세요.")); return; } }
        s.hide = [...s.hide, id].slice(-300);
        track("report", { idx: +el.dataset.n });
        UI.toast(__t("신고했어요. 이 장면은 이제 안 보여요"));
        if (UI.token() === here) away(); else saveState();
      },
    });
  }

  /* ── 올리기 ── */
  const FAIL = () => ({ day: __t("오늘은 다 올렸어요. 내일 또 올려 주세요"), many: __t("올린 장면이 가득 찼어요. 하나를 내려 주세요"), full: __t("지금은 올릴 수 없어요. 나중에 다시 해 주세요"), banned: __t("규칙을 여러 번 어겨 올릴 수 없어요"), removed: __t("규칙에 맞지 않아 내려간 영상이에요") });
  function share(id) {
    const s = store(), m = MyClips.get(id);
    if (!m || !conf.on) return;
    const rules = [__t("내가 찍었거나 써도 되는 영상만"), __t("벗은 몸·폭력·괴롭힘·위험한 행동 금지"), __t("허락 없이 남의 얼굴·주소·전화번호 금지"), __t("광고 금지"), __t("어기면 내려가고, 되풀이하면 못 올려요")];
    UI.show("scene-share", `${UI.plaque(__t("모두에게 공개하기"))}
      <div class="my-body sc-share"><div class="my-view gm-panel"><img class="my-still" src="${IMG(id + "-0")}" alt=""></div>
        <div class="gm-card sc-rules"><b>${__t("누구나 이 영상을 보고 더빙할 수 있어요")}</b><ul>${rules.map((x) => `<li>${x}</li>`).join("")}</ul><small>${__t("내 목소리와 대사 글은 올라가지 않아요. 검사가 끝나면 공개돼요.")}</small><a class="sc-mail" href="mailto:${conf.mail}">${conf.mail}</a></div>
        <div class="my-load" id="load" hidden><div class="bar"><i id="loadFill" style="width:0%"></i></div></div></div>
      <footer class="foot">${btn("back", __t("뒤로"), "ghost")}${btn("go", s.rules === conf.rules ? __t("올리기") : __t("동의하고 올리기"), "gold", "share")}</footer>`, {
      back: () => Maker.shelf(id), onLeave: () => { dead = true; if (off) off(); },
      go: async () => {
        if (busyUp) return;
        busyUp = true; stopped = false;
        const root = UI.root(), feet = root.querySelectorAll(".foot .btn"), fill = root.querySelector("#loadFill"), bar = root.querySelector("#load");
        feet.forEach((b) => b.setAttribute("aria-disabled", "true"));
        bar.hidden = false;
        s.rules = conf.rules; saveState();   // 누른 순간 = 동의
        const alive = () => !dead && !stopped;
        let why = "";
        try {
          const clip = await MyClips.open(id), file = clip && await MyMedia.pack(clip, { alive, onProgress: (p) => { if (!dead) fill.style.width = `${Math.round(p * 90)}%`; } });
          if (!alive()) why = "stop";
          else if (!file) why = "pack";
          else {
            const j = await api("new", new Blob([file], { type: "text/plain" }), 60000, { m: JSON.stringify({ player: me(), agree: conf.rules, lang: LANG, lines: clip.lines.map((l) => [+l.role.slice(1), +l.start.toFixed(3), +Math.min(l.end, clip.dur).toFixed(3)]) }) });
            s.map[id] = { id: j.id, status: j.status }; saveState();
          }
        } catch (e) { why = e.code || "net"; }
        busyUp = false;
        track("upload", { result: why ? "fail" : "ok", reason: why });
        if (dead) return;
        if (!why) { UI.toast(__t("올렸어요. 검사가 끝나면 공개돼요")); return Maker.shelf(id); }
        bar.hidden = true;
        feet.forEach((b) => b.removeAttribute("aria-disabled"));
        if (why !== "stop") UI.toast(FAIL()[why] || (why === "pack" ? __t("이 폰에서는 올릴 수 없는 영상이에요") : __t("연결이 안 돼요. 잠시 후 다시 시도해 주세요.")));
      },
    });
    let dead = false, stopped = false, busyUp = false;
    const off = window.DGL_PAUSE && DGL_PAUSE.on((p) => { if (p) stopped = true; });
  }

  /** 장면 화면 아래 칸 — 올리기 또는 지금 상태 + 내리기 */
  const STATUS = () => ({ pending: __t("검사 중이에요"), live: __t("공개 중"), hidden: __t("신고가 들어와 가려졌어요"), lock: __t("검사 중이에요"), gone: __t("규칙에 맞지 않아 내려갔어요") });
  function slot(id) {
    const p = store().map[id];
    if (!p) return conf.on ? btn("share", __t("모두에게 공개하기"), "green", "share") : "";
    return `<div class="sc-state"><span class="chip" id="scState">${STATUS()[p.status] || ""}</span>${p.status === "gone" ? "" : `<button class="chip chip-btn" data-act="unshare">${__t("공개 내리기")}</button>`}</div>`;
  }
  /** 장면 화면이 떴다 — 지금 상태를 물어 고친다 */
  async function refresh(id) {
    const s = store(), p = s.map[id], here = UI.token();
    if (!p) return;
    try {
      const j = await api("mine", { player: me() });
      const by = new Map(j.rows.map((r) => [r.id, r.status])), was = p.status;
      for (const k of Object.keys(s.map)) { const st = by.get(s.map[k].id); if (st) s.map[k].status = st; else if (s.map[k].id === p.id) delete s.map[k]; }
      saveState();
      if (UI.token() === here && (!s.map[id] || s.map[id].status !== was)) Maker.shelf(id);
    } catch (e) { /* 옛 상태 그대로 */ }
  }
  /** 서버에서 내린다 → 됐나. 안 되면 폰에서도 안 지운다(공개된 채 남는 일이 없게) */
  async function unshare(id) {
    const s = store(), p = s.map[id];
    if (!p) return true;
    if (p.status !== "gone") try { await api("delete/" + p.id, { player: me() }); } catch (e) { if (e.code !== "none") { UI.toast(__t("연결이 안 돼요. 잠시 후 다시 시도해 주세요.")); return false; } }
    delete s.map[id]; saveState();
    rows = rows.filter((r) => r.id !== p.id);
    return true;
  }
  return { init, board, rail, acts, dubbed, share, slot, refresh, unshare, get on() { return conf.on; }, get rows() { return rows; } };
})();
