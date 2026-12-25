"use strict";
/* 더빙 파티 — «친구 폰으로»(방 코드 · 각자 폰). 순서: 방 입구 → 파티룸(코드·초대·얼굴) → 내 배역 녹음(남 녹음은 안 들림)
 * → 대기실(사람별 진행 = 서버 상태) → 시사(방장 신호 · 모든 폰이 서버 시각에 같이) → 투표(가림) → 커튼콜.
 * 서버 = server/worker.js · 통로 = js/net.js. 한 폰 판(P)과 같은 모양으로 채워 녹음실·시사·커튼콜 화면을 그대로 쓴다. */
const RoomPlay = {
  me: (() => { const av = Math.floor(Math.random() * AVATARS.length); return { name: AVATARS[av].name, av }; })(),   // 얼굴은 아무거나 — 같은 얼굴로 들어오면 서버가 빈 얼굴로 바꾼다
  ready: false,       // 남 녹음을 다 받았나
  fetching: false,
  startTimer: null,

  /** 서버 상태 → 판(P) — 사람·배역·클립. 내 녹음(버퍼)은 지키고 남 녹음은 받을 때 채운다 */
  sync(s) {
    const newRound = !P || P.mode !== "room" || P.round !== s.round;
    if (newRound) {
      P = { mode: "room", round: s.round, players: [], clip: null, cast: {}, takes: [], retries: [], votes: [], turn: Net.me, voter: Net.me, me: Net.me };
      RoomPlay.ready = false;
    }
    P.players = s.players.map((p) => ({ name: p.name, av: p.av }));
    P.clip = CLIPS[s.clip.idx] || CLIPS[0];
    P.cast = JSON.parse(JSON.stringify(s.cast));
    while (P.takes.length < P.players.length) P.takes.push({});
    while (P.retries.length < P.players.length) P.retries.push(Shop.retries());
    if (s.votes) P.votes = s.votes;
  },

  /** 폴링으로 방이 바뀌었다 — 지금 화면에 맞춰 다음으로 */
  onState(s) {
    const scr = UI.root().dataset.screen;
    RoomPlay.sync(s);
    if (s.phase === "lobby") {
      if (scr === "room-lobby") Screens.roomLobby();
      /* «다시 보기»(시사 재생) 중에도 — 방장이 «방으로»를 누르면 sync 가 판(P)을 새 판으로 바꿔 돌던 재생이 없는 배역을 읽는다(2026-12-13 오류 72b313a4 · speaker undefined.length) */
      else if (scr === "curtain" || scr === "room-vote" || scr === "premiere") Screens.roomLobby();
      return;
    }
    if (s.phase === "rec" && scr === "room-lobby") { Screens.booth(Net.me, 0); return; }
    if (scr === "room-wait" || scr === "popcorn") {
      if (s.progress.every((p) => p.done)) RoomPlay.fetchAll();
      if (scr === "room-wait") Screens.roomWait();
      RoomPlay.maybeStart();
      return;
    }
    if (scr === "room-vote") {
      if (s.phase === "curtain") Screens.curtain();
      /* 남의 표로 상태가 바뀌어도 «내가 냈나»는 RoomPlay.voted 로만 — 여기서 sent 를 주면 아직 안 낸 폰 단추가 잠긴다(2026-12-10 room-flow 투표 멈춤) */
      else Screens.roomVote();
    }
  },

  /** 내 녹음 올리기 — 실패한 줄은 표를 달아 둔다. 안 그러면 서버 수가 안 차 방 전체가 «모두 녹음하면 시사»에서 멈춘다 */
  send(lineId, tk) {
    const current = P;
    tk.unsent = true;
    return Net.upload(lineId, tk.blob, tk.recAt, tk.score).then((ok) => {
      if (ok) tk.unsent = false;
      else if (ok === null) tk.bad = true;
      else if (P === current && !RoomPlay.resending) UI.toast(__t('연결이 끊겼어요. 이어지면 녹음을 다시 올릴게요'), 2600);
      return ok;
    });
  },
  resending: false,
  /** 대기실에서 못 올린 줄만 다시 — 다 올라갈 때까지 4초마다(방을 떠나거나 새 판이면 그만) */
  async resend() {
    if (RoomPlay.resending) return;
    RoomPlay.resending = true;
    try {
      const left = () => (P && P.mode === "room" && !Net.gone ? Object.entries(P.takes[Net.me] || {}).filter(([, tk]) => tk.unsent) : []);
      for (let todo = left(); todo.length; todo = left()) {
        const bad = todo.find(([, tk]) => tk.bad);
        if (bad) {   // 서버가 못 쓰는 녹음이라 했다 — 그 줄 녹음실로 되돌린다(횟수는 돌려준다)
          const k = Party.linesOf(Net.me).findIndex((l) => l.id === bad[0]);
          delete P.takes[Net.me][bad[0]];
          Screens.booth(Net.me, Math.max(0, k));
          UI.toast(__t('녹음이 비어 있어요. 한 번 더 녹음해 주세요'), 2600);
          return;
        }
        for (const [id, tk] of todo) await RoomPlay.send(id, tk);
        if (left().length) await new Promise((r) => setTimeout(r, 4000));
      }
    } finally { RoomPlay.resending = false; }
  },

  /** 남 녹음 받기 — 모두 끝난 뒤 한 번 */
  async fetchAll() {
    if (RoomPlay.ready || RoomPlay.fetching) return;
    RoomPlay.fetching = true;
    const current = P;
    const s = Net.state;
    const jobs = [];
    for (const [i, lines] of Object.entries(s.takes)) {
      if (+i === Net.me) continue;
      for (const [lineId, meta] of Object.entries(lines)) {
        jobs.push(Net.getTake(+i, lineId).then(AudioKit.decodeBlob).then((buffer) => {
          if (buffer && P === current) P.takes[+i][lineId] = { buffer, recAt: meta.recAt, score: meta.score };
        }));
      }
    }
    await Promise.all(jobs);
    RoomPlay.fetching = false;
    if (P !== current) return;
    RoomPlay.ready = true;
    if (UI.root().dataset.screen === "room-wait") Screens.roomWait();
    RoomPlay.maybeStart();
  },

  /** 방장이 시사를 틀었고 녹음을 다 받았으면 서버 시각에 맞춰 시작 — 늦었으면 그만큼 앞을 건너뛴다 */
  maybeStart() {
    const s = Net.state;
    if (!s || s.phase !== "show" || !RoomPlay.ready || RoomPlay.startTimer) return;
    const scr = UI.root().dataset.screen;
    if (scr !== "room-wait" && scr !== "popcorn") return;
    const wait = s.premiereAt - Net.serverNow();
    RoomPlay.startTimer = setTimeout(() => {
      RoomPlay.startTimer = null;
      const late = Math.max(0, (Net.serverNow() - s.premiereAt) / 1000);
      Screens.premiere(0, false, Math.min(late, P.clip.dur - 0.5));
    }, Math.max(0, wait));
    if (scr === "room-wait") Screens.roomWait();
  },

  async create() {
    if (RoomPlay.opening) return;
    RoomPlay.opening = true;
    for (let k = 0; k < 2; k++) {   // 한 번 실패(망 흔들림)면 바로 한 번 더
      try { const want = CLIPS[Screens._feature || 0]; const j = await Net.create(RoomPlay.me, want && Shop.clipOpen(want) ? want : CLIPS[0]); RoomPlay.sync(j.state); RoomPlay.opening = false; Screens.roomLobby(); return; }
      catch (e) { if (e.code === "off") break; }
    }
    RoomPlay.opening = false;
    UI.toast(__t('방을 못 열었어요. 인터넷을 확인해 주세요'));
  },

  joining: false,
  async join(code) {
    if (RoomPlay.joining) return;   // 답을 기다리는 동안 두 번 안 보낸다
    RoomPlay.joining = true;
    try { await RoomPlay.enterRoom(code); } finally { RoomPlay.joining = false; }
  },
  async enterRoom(code) {
    try {
      const j = await Net.join(code, RoomPlay.me);
      if (window.DGL && typeof window.DGL.track === "function") window.DGL.track("room_join_ok", { via: RoomPlay.linkCode === code ? "link" : "manual" });
      const p = j.state.players[j.me];
      /* 얼굴이 겹쳐 서버가 빈 얼굴로 바꿨다 — 이름이 옛 얼굴 이름 그대로면 새 얼굴 이름으로 */
      if (p.av !== RoomPlay.me.av && p.name === AVATARS[RoomPlay.me.av].name) Net.act("profile", { name: AVATARS[p.av].name }).catch(() => {});
      RoomPlay.sync(j.state);
      Screens.roomLobby();
    }
    catch (e) {
      /* 서버 일시 오류 — 방이 없다고 거짓말하지 않고 같은 자리에 «다시 시도» */
      if (!["full", "started", "no-room", "not-found"].includes(e.code)) {
        UI.toast(__t('연결이 늦어요'));
        if (UI.root().dataset.screen === "room-menu") Screens.roomMenu(code, true);
        return;
      }
      UI.toast(e.code === "full" ? __t('방이 꽉 찼어요') : e.code === "started" ? __t('이미 시작한 방이에요') : __t('그런 방이 없어요'));
    }
  },

  /** 방이 서버에서 사라졌다 — 녹음·시사·결과를 보는 중이면 끊지 않고, 방 답을 기다리는 화면이면 홈으로 */
  onGone(byMe) {
    const scr = UI.root().dataset.screen;
    if (!["room-lobby", "room-wait", "popcorn", "room-vote"].includes(scr) && !(byMe && scr === "curtain")) return;
    RoomPlay.leave();
    UI.toast(__t('그런 방이 없어요'));
  },

  leave() { Net.leave(); clearTimeout(RoomPlay.startTimer); RoomPlay.startTimer = null; P = null; Game.home(); },

  async share() {
    const code = Net.code;
    const web = /^https?:/.test(location.protocol) && !/localhost|127\.0\.0\.1/.test(location.host);
    // 코드만 넘긴다. 앱에서 보낸 초대도 설치 없이 참여할 수 있다.
    const base = web ? location.origin + location.pathname : "https://dumbgamelab.com/play/dubparty/";
    const url = base + "?room=" + encodeURIComponent(code);
    const text = __t('더빙 파티 방 코드 {0}, 같이 더빙하자', code);
    /* 앱 = 공유 플러그인(안드로이드 웹뷰엔 navigator.share 가 없어 복사만 됐다) */
    const plugin = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins && Capacitor.Plugins.Share;
    if (plugin) { try { await plugin.share({ title: __t('더빙 파티'), text, url }); return; } catch (e) { if (/cancel/i.test(String(e && e.message))) return; } }
    else if (navigator.share) { try { await navigator.share({ title: __t('더빙 파티'), text, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); UI.toast(__t('초대 글을 복사했어요')); }
    catch (e) { UI.toast(__t('방 코드 {0}, 친구에게 불러 주세요', code), 4000); }
  },
};
Net.onState(RoomPlay.onState);
Net.onGone(RoomPlay.onGone);

Object.assign(Screens, {
  /** 방 입구 — 내 얼굴·이름 + 방 만들기 · 코드 넣기 */
  roomMenu(prefill = "", retry = false) {
    const me = RoomPlay.me;
    UI.show("room-menu", __t('\n      {0}\n      <div class="body center">\n        <div class="room-box gm-panel">\n        <div class="room-me">\n          <button class="player-face" data-act="face" aria-label="얼굴 바꾸기">{1}</button>\n          <input class="player-name" id="meName" maxlength="6" value="{2}" aria-label="내 이름">\n        </div>\n        <button class="btn btn-gold btn-xl" data-act="create">{3}<span>방 만들기</span></button>\n        <div class="code-join">\n          <input class="code-input" id="codeIn" maxlength="4" autocapitalize="characters" autocomplete="off" placeholder="ABCD" value="{4}" aria-label="방 코드">\n          <button class="btn btn-blue {5}" data-act="join">{6}</button>\n        </div>\n        </div>\n      </div>\n      <footer class="foot"><button class="btn btn-ghost" data-act="back">홈</button></footer>', UI.plaque(__t('친구 폰으로')), UI.av(me, "xl"), UI.esc(me.name), UI.icon("mic"), UI.esc(prefill), retry ? "retry" : "", retry ? __t('다시 시도') : __t('들어가기')), {
      face: () => { me.av = (me.av + 1) % AVATARS.length; if (AVATARS.some((a) => a.name === me.name)) me.name = AVATARS[me.av].name; Screens.roomMenu(document.getElementById("codeIn").value); },
      create: () => RoomPlay.create(),
      join: () => {
        const c = document.getElementById("codeIn").value.toUpperCase().replace(/[^A-Z]/g, "");
        if (c.length !== 4) { UI.toast(__t('방 코드 4글자를 넣어 주세요')); return; }
        RoomPlay.join(c);
      },
      back: () => Hub.back(),
    });
    if (/^[A-Z]{4}$/.test(prefill)) {
      const box = UI.root().querySelector(".room-box");
      const create = box.querySelector('[data-act="create"]');
      const join = box.querySelector('[data-act="join"]');
      create.before(join.parentElement);
      join.classList.replace("btn-blue", "btn-gold");
      create.classList.replace("btn-gold", "btn-ghost");
      create.classList.remove("btn-xl");
    }
    Invite.entry(UI.root().querySelector(".room-box"));   // «친구 초대» 한 줄 — 키트가 있는 빌드만
    document.getElementById("meName").addEventListener("input", (e) => { me.name = e.target.value.trim() || AVATARS[me.av].name; });
  },

  /** 파티룸 — 방 코드 칩 · 초대 · 들어온 얼굴 · 배역(방장이 돌린다) · 시작(방장) */
  roomLobby() {
    const s = Net.state;
    if (!s) return Game.home();
    const host = Net.me === 0;
    const clip = P.clip;
    const typing = document.activeElement && document.activeElement.id === "lobbyName";
    if (typing) return;   // 이름을 치는 중엔 다시 그리지 않는다(다음 상태에 그린다)
    const roleCards = clip.roles.map((r) => {
      const who = P.cast[r.id] || [];
      const n = clip.lines.filter((l) => l.role === r.id).length;
      const faces = who.length > 1
        ? `${UI.av(P.players[who[0]], "sm")}<b class="vs">VS</b>${UI.av(P.players[who[1]], "sm")}`
        : who.length ? `${UI.av(P.players[who[0]], "sm")}<span class="who">${UI.esc(P.players[who[0]].name)}</span>` : __t('<span class="who empty">빈 배역</span>');
      return __t('<div class="role-card role-{0}">\n        <span class="chip chip-top">{1}대사 {2}</span>\n        <span class="role-face" style="background-image:url({3});background-position:{4}% {5}%"></span>\n        <b class="role-name">{6}</b>\n        <span class="role-who">{7}</span>\n      </div>', r.id, UI.icon("chat"), n, IMG(r.portrait.img), r.portrait.x, r.portrait.y, UI.esc(r.name), faces);
    }).join("");
    const rows = P.players.map((p, i) => {
      const mine = i === Net.me;
      const role = Party.rolesOf(i)[0];
      return `<div class="seat-card ${mine ? "me" : ""}">
        ${i === 0 ? __t('<i class="seat-host">방장</i>') : ""}
        ${mine ? __t('<button class="player-face" data-act="face" aria-label="얼굴 바꾸기">{0}</button>', UI.av(p, "lg")) : `<span class="player-face">${UI.av(p, "lg")}</span>`}
        ${mine ? __t('<input class="seat-name" id="lobbyName" maxlength="6" value="{0}" aria-label="내 이름">', UI.esc(p.name)) : `<b class="seat-name">${UI.esc(p.name)}</b>`}
        <button class="chip chip-btn" data-act="role" data-i="${i}" ${host ? "" : 'aria-disabled="true"'}>${role ? UI.esc(Party.role(role).short) : "-"}</button>
      </div>`;
    }).join("");
    const seats = Array.from({ length: CONFIG.maxPlayers - P.players.length }, () => __t('<div class="seat-card empty"><span class="seat-txt">빈 자리</span></div>')).join("");
    const strip = `<div class="week-row room-clips">${clipOrder().map((i) => [CLIPS[i], i]).map(([c, i]) => `
      <button class="week-clip ${c === clip ? "on" : ""}" data-act="clip" data-i="${i}" aria-label="${UI.esc(c.title)}" ${host ? "" : 'aria-disabled="true"'}><span class="week-thumb"><img src="${IMG(c.cuts[0].img)}" alt="">${host && !Shop.clipOpen(c) ? __t('<img class="lock-badge" src="{0}" alt="잠김">', IMG("ic-lock")) : ""}</span><b>${UI.esc(c.title)}</b></button>`).join("")}</div>`;
    const canGo = P.players.length >= CONFIG.minPlayers && !Party.emptyRoles().length;
    UI.show("room-lobby", __t('\n      {0}\n      {1}\n      <div class="body scroll">\n        <div class="room-code">\n          <span class="room-code-cap">방 코드</span>\n          <b class="room-code-val" id="roomCode">{2}</b>\n          <button class="btn btn-blue btn-sm" data-act="share">{3}<span>초대</span></button>\n        </div>\n        <div class="seats">{4}{5}</div>\n        {6}\n        <div class="roles">{7}</div>\n      </div>\n      <footer class="foot">\n        <button class="btn btn-ghost" data-act="leave">나가기</button>\n        {8}\n      </footer>', UI.plaque(__t('파티룸')), UI.steps(0), UI.esc(s.code), UI.icon("share"), rows, seats, strip, roleCards, host ? `<button class="btn btn-gold btn-wide" data-act="go" ${canGo ? "" : 'aria-disabled="true"'}>${P.players.length < CONFIG.minPlayers ? __t('친구를 기다려요') : __t('시작')}</button>`
          : __t('<span class="score-chip wait-chip">방장이 시작하면 바로 녹음해요</span>')), {
      share: () => RoomPlay.share(),
      face: () => {
        const used = P.players.map((q) => q.av);
        let a = P.players[Net.me].av;
        do { a = (a + 1) % AVATARS.length; } while (used.includes(a) && a !== P.players[Net.me].av);
        Net.act("profile", { av: a }).catch(() => {});
      },
      role: (el) => Net.act("role", { player: +el.dataset.i }).catch(() => {}),
      /* 방장이 연 팩이면 친구 폰은 잠김을 묻지 않는다(방장 프리미엄 = 방 친구도 팩) — 잠긴 건 방장 폰에서만 막는다 */
      clip: (el) => { const c = CLIPS[+el.dataset.i]; if (!Shop.clipOpen(c)) { UI.toast(__t('{0}, 상점에서 열어요', Shop.packOf(c).name)); return; } Net.setClip(c).catch(() => {}); },
      leave: () => RoomPlay.leave(),
      go: () => Net.act("start").catch((e) => UI.toast(e.code === "slow" || !e.code ? __t('연결이 늦어요') : e.code === "need-players" ? __t('2명부터 시작해요') : __t('아직 못 시작해요'))),
    });
    const nm = document.getElementById("lobbyName");
    if (nm) nm.addEventListener("change", () => { RoomPlay.me.name = nm.value.trim() || RoomPlay.me.name; Net.act("profile", { name: nm.value }).catch(() => {}); });
  },

  /** 대기실(방) — 사람별 진행 막대는 서버가 센 녹음 수 · 다 끝나면 완성본을 받고 방장이 시사를 튼다 */
  roomWait() {
    const s = Net.state;
    if (Net.gone) { RoomPlay.leave(); UI.toast(__t('그런 방이 없어요')); return; }
    const all = s.progress.every((p) => p.done);
    const done = s.progress.filter((p) => p.done).length;
    const host = Net.me === 0;
    if (all && !RoomPlay.ready) RoomPlay.fetchAll();   // 내가 마지막으로 끝냈으면 상태가 더 안 바뀐다 — 여기서 받기 시작
    const cards = P.players.map((p, i) => {
      const g = s.progress[i];
      const role = Party.rolesOf(i).map((id) => UI.esc(Party.role(id).short)).join(" · ");
      return `<div class="gr-card ${g.done ? "fin" : ""}">
        ${UI.av(p)}
        <div class="gr-txt"><b>${UI.esc(p.name)}${i === Net.me ? __t(' (나)') : ""}</b><span>${role}</span></div>
        <span class="gr-tag ${g.done ? "tag-ok" : "tag-rec"}">${g.done ? __t('녹음 끝') : __t('녹음 중')}</span>
        <div class="gr-bar"><div class="bar"><i style="width:${Math.round((g.n / Math.max(1, g.all)) * 100)}%"></i></div><b>${g.n}/${g.all}</b></div>
      </div>`;
    }).join("");
    const counting = s.phase === "show";
    const label = counting ? __t('곧 시사가 시작돼요') : !all ? __t('모두 녹음하면 시사') : !RoomPlay.ready ? __t('완성본 받는 중') : host ? __t('시사 시작') : __t('방장이 시사를 틀어요');
    UI.show("room-wait", __t('\n      {0}\n      {1}\n      <div class="body scroll">\n        <div class="gr-head"><b>{2}/{3}</b><span>녹음 끝 · 시사에서 처음 같이 들어요</span></div>\n        <div class="gr-cards">{4}</div>\n        <button class="mini-card" data-act="mini">\n          <img class="mini-art" src="{5}" alt="">\n          <span class="mini-txt"><b>팝콘 잡기</b><span>시사 전에 한 판 · 최고 {6}개</span></span>\n          {7}\n        </button>\n      </div>\n      <footer class="foot"><button class="btn btn-gold btn-wide" data-act="go" {8}>{9}<span>{10}</span></button></footer>', UI.plaque(__t('대기실')), UI.steps(2), done, P.players.length, cards, IMG("bucket"), state.popBest, UI.icon("play", "mini-go"), host && all && RoomPlay.ready && !counting ? "" : 'aria-disabled="true"', UI.icon("play"), label), {
      mini: () => Screens.popcorn(),
      go: () => Net.act("premiere").catch((e) => UI.toast(e.code === "slow" || !e.code ? __t('연결이 늦어요') : __t('아직 녹음 중인 배우가 있어요'))),
    });
  },

  /** 투표(방) — 내 폰에서 한 표 · 다 모일 때까지 누가 누굴 골랐는지 가린다 */
  roomVote(sent = false, retry = RoomPlay.voteRetry === Net.state.round) {
    const s = Net.state;
    const me = P.players[Net.me];
    const voted = sent || RoomPlay.voted === s.round;
    const cands = P.players.map((p, i) => ({ p, i })).filter((c) => c.i !== Net.me);
    Net.mark("vote-ui", { sent, voted, v: s.v, mine: RoomPlay.voted, round: s.round });
    const cards = cands.map(({ p, i }) => `
      <button class="vote-card ${retry && !voted ? "retry" : ""}" data-act="pick" data-i="${i}" ${voted ? 'aria-disabled="true"' : ""}>${UI.av(p, "lg")}<b>${UI.esc(p.name)}</b><span class="chip">${Party.rolesOf(i).map((r) => UI.esc(Party.role(r).name)).join(" · ")}</span></button>`).join("");
    UI.show("room-vote", __t('\n      {0}\n      {1}\n      <div class="body center">\n        <div class="voter">{2}<b>{3}</b></div>\n        <div class="vote-count"><b>{4}/{5}</b><span>투표 · 끝까지 가림</span></div>\n        <div class="vote-grid">{6}</div>\n      </div>', UI.plaque(__t('BEST VOICE 투표')), UI.steps(4), UI.av(me), voted ? __t('한 표 접수! 다른 배우를 기다려요') : retry ? __t('다시 시도') : __t('{0} 배우님 한 표', UI.esc(me.name)), s.voted, P.players.length, cards), {
      pick: (el) => {
        RoomPlay.voted = s.round;
        UI.toast(__t('한 표 접수'));
        const log = (window.__dpVote = { pick: +el.dataset.i, at: Date.now(), res: "sent" });
        Net.act("vote", { pick: +el.dataset.i }).then(() => { log.res = "ok"; }, (e) => { log.res = e.code || String(e); RoomPlay.voted = 0; RoomPlay.voteRetry = s.round; UI.toast(__t('연결이 늦어요')); if (UI.root().dataset.screen === "room-vote") Screens.roomVote(); });
        Screens.roomVote(true);
      },
    });
  },
});
