"use strict";
/* 더빙 파티 — 목소리 대결: 혼자 한 줄 더빙한 뒤 그 목소리를 링크로 넘기면, 친구가 듣고 같은 줄로 받아친다.
 *   링크 하나 = 대결 한 판(server/dare.mjs). 단톡방에 올리면 여러 명이 답하고, 누가 열든 같은 순위판을 본다.
 *   보내기(send) → 순위판(board: 친구 목소리 듣기 → 나도 해 보기) → 녹음실·시사(Game.quick 그대로 · P.dare) → 순위판(내 줄이 끼어든다 → 답장 보내기).
 *   보낸 사람은 다음에 켤 때 홈에서 «답장이 왔어요»를 본다(푸시 없음 · 켤 때와 돌아올 때 한 번씩만 묻는다).
 * 목소리가 폰 밖으로 나가는 길은 «링크 보내기»·«답장 보내기» 단추뿐이고, 둘 다 그 화면에 누가 듣고 언제 지워지는지 적는다. */
const Dare = (() => {
  const KEEP = 6, WEEK = 7 * 24 * 3600e3, ERR = { gone: 1, "not-found": 1 };
  /* 내가 보냈거나 답한 판 — { code, key, clip, at(내 자리 · 0 = 보낸 사람), t, seen(본 답장 수), n(지금 답장 수), from(마지막 답장 {name, av}) } */
  const mine = () => (state.dares = (state.dares || []).filter((d) => Date.now() - d.t < WEEK));
  const find = (code) => mine().find((d) => d.code === code);
  const newKey = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const track = (n, p) => funnelTrack(n, p);
  const voices = new Map();   // "<코드>/<자리>" → 푼 소리(이번 실행)

  async function call(method, path, { body, key } = {}) {
    const [res, j] = await Net.ask(Net.api + "/v1/dare" + path, { method, body, headers: key ? { "x-dp-token": key } : {} }, body ? 20000 : 8000,
      async (r) => [r, await r.json().catch(() => ({}))]);
    if (!res.ok || !j.ok) { const e = new Error(j.err || "net"); e.code = j.err || "net"; throw e; }
    return j;
  }
  /** 녹음 시각은 대사 시작에서 잰 값으로 보낸다 — 언어마다 원음 길이가 달라 장면 시각이 다르다 */
  const note = (key, line, tk) => new URLSearchParams({ key, name: state.nick || "", av: RoomPlay.me.av, score: Math.round((tk.score || 0) * 100), recAt: (tk.recAt - line.start).toFixed(3), fx: tk.effect && tk.effect !== "plain" ? tk.effect : "" });
  const lastLine = (clip) => clip.lines[clip.lines.length - 1];
  const nameOf = (v) => v.name || (AVATARS[v.av] || AVATARS[0]).name;
  const say = (e) => UI.toast(e && e.code === "slow" ? __t('연결이 늦어요') : e && e.code === "full" ? __t('자리가 꽉 찼어요') : __t('연결이 안 돼요. 잠시 후 다시 시도해 주세요.'), 2600);

  /** 이 테이크를 넘길 수 있나 — 앱에 든 장면 · 말이 난 녹음 */
  const can = (clip, tk) => !!(tk && tk.blob && tk.span && !P.dub && !clip.my && !clip.pub && clip.lines.length > 1);

  /** 결과 화면 단추 */
  function button(tools, clip, tk) {
    if (!can(clip, tk)) return;
    const b = document.createElement("button");
    b.className = "btn btn-blue btn-dare";
    b.dataset.act = "dare";
    b.innerHTML = UI.icon("mic") + "<span>" + UI.esc(tk.dare ? __t('또 넘기기') : __t('친구에게 넘기기')) + "</span>";
    tools.prepend(b);
    if (!P.dareSeen) { P.dareSeen = true; track("dare_shown", { clip: clip.id }); }
  }

  /* ── 보내기 ── */
  function send() {
    const clip = P.clip, line = lastLine(clip), tk = Party.take(line, 0), me = RoomPlay.me;
    if (tk.dare) return share(tk.dare, clip, tk, false);
    track("dare_make", { step: "open", clip: clip.id });
    const nick = () => { const v = document.getElementById("meName").value.trim(); me.name = v || AVATARS[me.av].name; state.nick = v; saveState(); };
    const back = () => { nick(); Screens.curtain(); };
    UI.show("dare", `
      ${UI.plaque(__t('친구에게 넘기기'))}
      <div class="body dare-send">
        ${UI.marquee(`<img class="scene" src="${IMG(Scene.cutAt(clip, line.start))}" alt="">`, "sm")}
        <div class="act-say">“${UI.esc(__t(line.text))}”</div>
        <button class="btn btn-gold btn-xl" data-act="go">${UI.icon("share")}<span>${__t('링크 보내기')}</span></button>
        ${Duel.entry("dare")}
        <p class="dare-note">${__t('링크를 받은 사람은 내 목소리를 들을 수 있어요. 7일 뒤 지워져요.')}</p>
        <div class="dare-me">
          <button class="player-face" data-act="face" aria-label="${__t('얼굴 바꾸기')}">${UI.av(me, "lg")}</button>
          <input class="player-name" id="meName" maxlength="8" value="${UI.esc(state.nick || "")}" placeholder="${__t('내 이름')}" aria-label="${__t('내 이름')}">
        </div>
      </div>
      <footer class="foot"><button class="btn btn-ghost" data-act="back">${__t('뒤로')}</button></footer>`, {
      face: (el) => { me.av = (me.av + 1) % AVATARS.length; el.innerHTML = UI.av(me, "lg"); },
      back,
      duel: () => { nick(); Duel.open("dare", Game.home); },
      go: async (el) => {
        if (el.getAttribute("aria-busy")) return;
        nick();
        const here = UI.token(), label = el.querySelector("span");
        el.setAttribute("aria-busy", "true"); label.textContent = __t('보내는 중');
        try {
          if (!tk.dare) {
            const key = newKey(), q = note(key, line, tk);
            q.set("clip", clip.id); q.set("line", line.id);
            const { code } = await call("POST", "?" + q, { body: tk.blob });
            tk.dare = code;
            state.dares = [{ code, key, clip: clip.id, at: 0, t: Date.now(), seen: 0, n: 0 }, ...mine()].slice(0, KEEP);
            saveState();
            track("dare_make", { step: "made", clip: clip.id, score: Math.round((tk.score || 0) * 100) });
          }
        } catch (e) {
          track("dare_make", { step: "fail", err: e.code || "net" });
          if (UI.token() === here) { el.removeAttribute("aria-busy"); label.textContent = __t('다시 시도'); say(e); }
          return;
        }
        /* 올리는 사이 뒤로 갔으면 공유창을 띄우지 않는다 — 떠난 뒤 결과 화면 위로 뒤늦게 떠서 앱을 가렸다(램 1.8GB 폰이 가려진 지 2초 뒤 메모리 부족 종료 · t-261230-olz2). 다시 누르면 바로 뜬다 */
        if (UI.token() !== here) return;
        const how = await share(tk.dare, clip, tk, false);
        if (UI.token() !== here) return;
        el.removeAttribute("aria-busy"); label.textContent = __t('링크 보내기');
        if (how === "shared" || how === "copied") Screens.curtain();
      },
    });
  }
  /** 링크를 보낸다 — 글은 점수 한 줄(답은 안 알려 준다) */
  async function share(code, clip, tk, reply) {
    const pct = Math.round((tk ? tk.score || 0 : 0) * 100), url = Links.url({ dare: code });
    const body = (reply ? __t('받아쳤다! 박자 {0}%. 들어 봐', pct) : pct ? __t('{0} 더빙 대결, 내 박자 {1}%. 너는?', __t(clip.title), pct) : __t('{0} 더빙 대결, 너도 해 봐', __t(clip.title))) + "\n" + url;
    const how = await Links.text(body);
    track("dare_share", { result: how, reply: reply ? 1 : 0, clip: clip.id });
    if (how === "copied") UI.toast(__t('링크를 복사했어요. 친구에게 붙여 넣어 주세요'), 2600);
    else if (how === "shared" && !reply) UI.toast(__t('친구가 받아치면 홈에 떠요'), 2600);
    else if (how === "fail") UI.toast(__t('다시 눌러 주세요'));
    return how;
  }

  /* ── 순위판 ── */
  /** 링크로 왔다 — 판을 읽어 연다. 사라진 판이면 새로 하기, 안 이어지면 다시 시도 */
  async function open(code, back = Game.home) {
    const wait = (html, acts) => UI.show("dare", `${UI.plaque(__t('목소리 대결'))}<div class="body center dare-wait">${html}</div><footer class="foot"><button class="btn btn-ghost" data-act="back">${__t('홈')}</button></footer>`, { back, ...acts });
    wait(`<div class="gm-card dare-msg">${__t('친구 목소리 받는 중')}</div>`);
    const here = UI.token();
    let d;
    try { d = (await call("GET", "/" + code)).dare; }
    catch (e) {
      if (UI.token() !== here) return;
      const gone = !!ERR[e.code];
      track("dare_open", { ok: 0, err: e.code || "net" });
      if (gone && state.dares) { state.dares = mine().filter((x) => x.code !== code); saveState(); }
      wait(`<div class="gm-card dare-msg">${gone ? __t('이 대결은 끝났어요') : __t('연결이 안 돼요. 잠시 후 다시 시도해 주세요.')}</div>
        <button class="btn btn-gold btn-xl" data-act="go">${UI.icon(gone ? "mic" : "retry")}<span>${gone ? __t('내가 시작하기') : __t('다시 시도')}</span></button>`,
        { go: () => (gone ? Game.quick(CLIPS.find((c) => Shop.clipOpen(c) && c.lines.length > 1), true) : open(code, back)) });
      return;
    }
    const clip = CLIPS.find((c) => c.id === d.clip);
    if (UI.token() !== here) return;
    if (!clip || lastLine(clip).id !== d.line) { back(); UI.toast(__t('이 대결은 끝났어요')); return; }
    if (!Shop.clipOpen(clip)) { state.gift = clip.id; saveState(); }   // 받은 장면은 잠긴 팩이어도 그 한 편이 열린다
    const own = find(code);
    if (own) { own.seen = own.n = d.voices.length - 1; saveState(); }
    track("dare_open", { ok: 1, n: d.voices.length, own: own ? 1 : 0, clip: clip.id });
    board({ d, clip, back });
  }
  async function voice(d, v) {
    const id = d.code + "/" + v.at;
    if (!voices.has(id)) {
      const blob = await Net.ask(Net.api + "/v1/dare/" + d.code + "/voice/" + v.at, {}, 15000, (r) => { if (!r.ok) throw new Error("voice"); return r.blob(); });
      const buf = await AudioKit.decodeBlob(blob);
      if (!buf) throw new Error("decode");
      voices.set(id, v.fx ? AudioKit.voice(buf, v.fx) : buf);
    }
    return voices.get(id);
  }

  /** g = { d, clip, back, tk?(방금 녹음 · 아직 안 보냄), sent? } */
  function board(g) {
    const { d, clip } = g, line = lastLine(clip), own = find(d.code), fresh = !!g.tk && !g.sent;
    const rows = d.voices.filter((v) => !(fresh && own && v.at === own.at)).map((v) => ({ ...v, me: !!own && v.at === own.at }));
    if (fresh) rows.push({ at: -1, me: true, name: state.nick || "", av: RoomPlay.me.av, score: Math.round((g.tk.score || 0) * 100), recAt: g.tk.recAt - line.start });
    rows.sort((a, b) => b.score - a.score || a.at - b.at);
    const done = !!own && !fresh, first = d.voices[0];
    const main = fresh ? ["reply", "share", own ? __t('다시 답장 보내기') : __t('답장 보내기')] : done ? ["more", "share", __t('친구 더 부르기')] : ["listen", "speaker", __t('{0} 목소리 듣기', nameOf(first))];
    const root = UI.root();
    UI.show("dare", `
      ${UI.plaque(__t('목소리 대결'))}
      <div class="body dare-board">
        ${UI.marquee(`<img class="scene" src="${IMG(Scene.cutAt(clip, line.start))}" alt=""><div class="scene-hud"><span class="chip">${UI.esc(__t(clip.title))}</span></div>`, "sm")}
        <div class="act-say">“${UI.esc(__t(line.text))}”</div>
        <div class="dare-rows">${rows.map((v, i) => `<button class="dare-row${v.me ? " me" : ""}" data-act="hear" data-at="${v.at}">
          <b class="dare-rank">${i + 1}</b>${UI.av({ name: nameOf(v), av: v.av }, "sm")}
          <span class="dare-who"><b>${UI.esc(v.me ? __t('나') : nameOf(v))}</b><span class="act-bar"><i style="width:${v.score}%"></i></span></span>
          <strong>${v.score}%</strong>${UI.icon("speaker")}</button>`).join("")}</div>
        <button class="btn btn-gold btn-xl" data-act="${main[0]}">${UI.icon(main[1])}<span>${UI.esc(main[2])}</span></button>
        ${fresh ? `<p class="dare-note">${__t('답장을 보내면 이 링크를 가진 사람이 내 목소리를 들을 수 있어요. 7일 뒤 지워져요.')}</p>` : ""}
        <button class="chip chip-btn chip-soft dare-drop" data-act="${done ? "drop" : "flag"}" ${done ? "" : "hidden"}>${done ? __t('내 목소리 지우기') : __t('이 목소리 신고')}</button>
      </div>
      <footer class="foot">${fresh ? `<button class="btn btn-ghost" data-act="retry">${UI.icon("retry")}<span>${__t('다시 찍기')}</span></button>` : `<button class="btn btn-ghost" data-act="back">${__t('홈')}</button>`}
        ${fresh || g.sent ? `<button class="btn btn-blue" data-act="next">${UI.icon("next")}<span>${__t('다음 장면')}</span></button>` : ""}</footer>`, {
      back: () => g.back(),
      hear: (el) => { const v = rows.find((x) => x.at === +el.dataset.at); hear(v); },
      listen: () => hear(rows.find((v) => v.at === 0) || rows[0], true),
      take: () => { track("dare_take", { clip: clip.id }); Game.quick(clip, true, g); },
      retry: () => { P.takes[0] = {}; Screens.booth(0, 0); },
      next: () => Game.nextClip(),
      more: () => share(d.code, clip, { score: ((rows.find((v) => v.me) || {}).score || 0) / 100 }, own && own.at > 0),
      reply: (el) => reply(g, el),
      drop: (el) => drop(g, own, el),
      flag: (el) => flag(g, el),
    });
    const here = UI.token(), $ = (s) => root.querySelector(s), img = $(".marquee .scene");
    let last = null;
    const light = (at) => root.querySelectorAll(".dare-row").forEach((r) => r.classList.toggle("on", +r.dataset.at === at));
    /* 소리 없이 입만 도는 화면 — 듣기가 끝나면 여기로 돌아온다 */
    const idle = () => { if (UI.token() !== here) return; light(null); const from = Math.max(0, line.start - 0.2); Scene.play(Scene.only(clip, line, from), from, Math.min(clip.dur, line.end + 0.5), { img, mute: true, onEnd: idle, onAbort: () => {} }); };
    /** 한 목소리를 튼다 — whole = 앞 배우의 말부터(처음 듣는 사람은 무슨 장면인지 모른다) */
    async function hear(v, whole = false) {
      if (!v) return false;
      const ask = whole && clip.lines[clip.lines.length - 2], btn = $('[data-act="listen"]');
      AudioKit.ac();   // 누른 순간 소리를 깨운다(기다린 뒤엔 막힌다)
      if (btn) btn.setAttribute("aria-busy", "true");
      let buf, lead;
      try { [buf, lead] = await Promise.all([v.at < 0 ? g.tk.buffer : voice(d, v), ask ? AudioKit.loadGuide(clip.id, ask.id) : null]); }
      catch (e) { if (UI.token() === here) { if (btn) btn.removeAttribute("aria-busy"); say(e); } return false; }
      if (UI.token() !== here) return false;
      if (btn) btn.removeAttribute("aria-busy");
      const t = line.start + v.recAt - CONFIG.latency, from = ask ? Math.max(0, ask.start - 0.1) : Math.max(0, Math.min(line.start, t + 0.15) - 0.2);
      const sounds = [{ buffer: buf, t }];
      if (lead) sounds.push({ buffer: lead, t: ask.start });
      light(v.at);
      last = v;
      if (!v.me && !d.heard) { d.heard = true; track("dare_heard", { clip: clip.id }); }
      return new Promise((ok) => Scene.play(ask ? clip : Scene.only(clip, line, from), from, Math.min(clip.dur, line.end + 0.5), { img, sounds,
        onEnd: () => { ok(true); after(); idle(); }, onAbort: () => { ok(false); after(); light(null); } }));
    }
    /** 들었다 — 큰 단추가 «나도 해 보기»로 바뀌고 신고가 선다 */
    function after() {
      if (UI.token() !== here) return;
      const b = $('[data-act="listen"]'), f = $('[data-act="flag"]');
      if (b) { b.dataset.act = "take"; b.innerHTML = UI.icon("mic") + "<span>" + UI.esc(__t('나도 해 보기')) + "</span>"; }
      if (f && last) { f.hidden = last.me; f.dataset.at = last.at; delete f.dataset.sure; f.textContent = __t('이 목소리 신고'); }
    }
    /* 내 녹음을 마치고 왔다 — 친구 것 다음 내 것을 이어 튼다(둘의 차이가 볼거리다) */
    if (fresh) (async () => {
      const him = rows.find((v) => v.at === 0) || rows.find((v) => !v.me);
      if (him && await hear(him) && UI.token() === here && last === him) hear(rows.find((v) => v.me));
    })();
    else idle();
    if (g.sent) Links.installSlot(root, "dare");
    if (g.sent || done) return;
    voice(d, first).catch(() => {});   // 누르면 바로 나오게 미리 받는다
  }

  async function reply(g, el) {
    if (el.getAttribute("aria-busy")) return;
    const { d, clip } = g, line = lastLine(clip), here = UI.token(), label = el.querySelector("span"), old = find(d.code), key = old ? old.key : newKey();
    el.setAttribute("aria-busy", "true"); label.textContent = __t('보내는 중');
    try {
      const j = await call("PUT", "/" + d.code + "/reply?" + note(key, line, g.tk), { body: g.tk.blob });
      state.dares = [{ code: d.code, key, clip: clip.id, at: j.at, t: old ? old.t : Date.now(), seen: j.dare.voices.length - 1, n: j.dare.voices.length - 1 }, ...mine().filter((x) => x.code !== d.code)].slice(0, KEEP);
      saveState();
      voices.delete(d.code + "/" + j.at);
      track("dare_reply", { ok: 1, clip: clip.id, n: j.dare.voices.length, win: Math.round((g.tk.score || 0) * 100) > (d.voices[0] || {}).score ? 1 : 0 });
      const next = { ...g, d: j.dare, sent: true };
      if (UI.token() !== here) return;   // 답장은 갔다 — 떠난 화면에서 공유창을 띄우지 않는다
      const how = await share(d.code, clip, g.tk, true);
      if (UI.token() !== here) return;
      board(next);
      if (how === "cancelled" || how === "shared") UI.toast(__t('답장이 남았어요'));
    } catch (e) {
      track("dare_reply", { ok: 0, err: e.code || "net" });
      if (UI.token() !== here) return;
      el.removeAttribute("aria-busy"); label.textContent = __t('다시 시도');
      if (ERR[e.code]) UI.toast(__t('이 대결은 끝났어요')); else say(e);
    }
  }
  /** 지우기 — 한 번 더 눌러야 지운다 */
  async function drop(g, own, el) {
    if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = own.at ? __t('정말 지우기') : __t('대결 전체 지우기'); return; }
    try { await call("POST", "/" + g.d.code + "/delete", { key: own.key }); }
    catch (e) { if (!ERR[e.code]) return say(e); }
    state.dares = mine().filter((x) => x.code !== g.d.code); saveState();
    track("dare_delete", { own: own.at ? 0 : 1 });
    UI.toast(__t('지웠어요'));
    g.back();
  }
  /** 신고 — 방금 들은 목소리를 바로 가린다 */
  async function flag(g, el) {
    const at = +el.dataset.at;
    if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = __t('정말 신고하기'); return; }
    try { await call("POST", "/" + g.d.code + "/report?at=" + at); }
    catch (e) { if (!ERR[e.code]) return say(e); }
    track("dare_report", {});
    UI.toast(__t('신고했어요. 이 목소리는 이제 안 나와요'), 2600);
    if (!at) return g.back();
    open(g.d.code, g.back);
  }

  /* ── 보낸 사람에게 돌아오는 소식 ── */
  let asked = 0;
  /** 답장이 왔나 — 켤 때·5분 넘게 나갔다 왔을 때만 묻는다. 새 답장이 있으면 홈을 다시 그린다 */
  async function check() {
    if (Date.now() - asked < 300e3 || !navigator.onLine) return;
    const list = mine().filter((d) => d.at === 0);
    if (!list.length) return;
    asked = Date.now();
    let news = false;
    await Promise.all(list.map(async (own) => {
      try {
        const { dare } = await call("GET", "/" + own.code), n = dare.voices.length - 1, v = dare.voices[n];
        if (n > own.seen && n !== own.n) { news = true; track("dare_news", { n }); }
        own.n = n;
        if (n > 0) own.from = { name: v.name, av: v.av };
      } catch (e) { if (ERR[e.code]) state.dares = state.dares.filter((x) => x !== own); }
    }));
    saveState();
    if (news && UI.root().dataset.screen === "home" && Hub.tab === "home" && !Scene.playing()) Hub.open("home");
  }
  /** 홈 맨 위 한 줄 — 아직 안 본 답장(없으면 빈 글자) */
  function news() {
    const d = mine().find((x) => x.at === 0 && x.n > x.seen && x.from);
    if (!d) return "";
    return `<button class="dare-row dare-news" data-act="darenews" data-code="${d.code}">${UI.av({ name: nameOf(d.from), av: d.from.av }, "sm")}<span class="dare-who"><b>${UI.esc(__t('{0} 답장이 왔어요', nameOf(d.from)))}</b></span>${UI.icon("play")}</button>`;
  }
  /** «내 것» 탭 — 살아 있는 대결 */
  function shelf() {
    const own = mine().map((d) => ({ d, c: CLIPS.find((x) => x.id === d.clip) })).filter((x) => x.c).slice(0, 3);
    if (!own.length) return "";
    return `<section class="week dare-shelf"><div class="week-head"><b>${__t('목소리 대결')}</b></div>${own.map(({ d, c }) => `<button class="dare-row" data-act="darenews" data-code="${d.code}"><img class="dare-cut" src="${IMG(c.cuts[c.cuts.length - 1].img)}" alt=""><span class="dare-who"><b>${UI.esc(__t(c.title))}</b></span><strong>${Math.max(1, (d.n || 0) + 1)}</strong>${UI.icon("mic")}</button>`).join("")}</section>`;
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });

  return { button, send, open, board, check, news, shelf, result: () => board({ ...P.dare, tk: Party.take(lastLine(P.clip), 0), sent: false }) };
})();
