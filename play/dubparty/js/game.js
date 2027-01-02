"use strict";
/* 더빙 파티 — 판(파티) 상태와 화면 순서.
 * 순서: 홈 → 클립 고르기 → (파티) 배역 나누기 → [차례 넘기기 → 녹음실]×사람 → 대기 → 시사 → (파티) 투표 → 커튼콜 → 다음 클립 */
let P = null;
/* 자율 QA·촬영이 읽는 창 — 판 상태는 읽기만 */
Object.defineProperty(window, "P", { get: () => P });

const Party = {
  create(mode) {
    P = {
      mode,
      players: mode === "solo" ? [{ name: state.nick || __t('배우님'), av: 3 }] : [{ name: __t('토끼'), av: 0 }, { name: __t('댕댕이'), av: 1 }],
      clip: null,
      cast: {},        // roleId → [playerIdx…] (둘이면 VS)
      takes: [],       // [playerIdx] → { lineId → take }
      retries: [],     // [playerIdx] → 남은 다시 녹음
      votes: [],       // [voterIdx] → 뽑은 playerIdx
      turn: 0,         // 지금 녹음하는 사람
      voter: 0,
    };
    return P;
  },

  pick(clip) {
    P.clip = clip;
    P.takes = P.players.map(() => ({}));
    P.retries = P.players.map(() => Shop.retries());
    P.votes = [];
    P.turn = 0;
    P.voter = 0;
    this.autoCast();
  },

  /** 사람 i → 배역 i % 배역 수. 사람이 더 많으면 같은 배역 둘 = VS */
  autoCast() {
    const roles = P.clip.roles;
    P.cast = {};
    for (const r of roles) P.cast[r.id] = [];
    if (P.mode === "solo") {
      for (const r of roles) P.cast[r.id] = [0];
      return;
    }
    P.players.forEach((_, i) => P.cast[roles[i % roles.length].id].push(i));
  },

  /** 사람 i 의 배역을 다음 배역으로 돌린다 */
  cycleRole(i) {
    const roles = P.clip.roles;
    const cur = this.rolesOf(i)[0];
    const at = roles.findIndex((r) => r.id === cur);
    const next = roles[(at + 1) % roles.length].id;
    for (const id in P.cast) P.cast[id] = P.cast[id].filter((p) => p !== i);
    P.cast[next].push(i);
    P.cast[next].sort((a, b) => a - b);
  },

  rolesOf(i) {
    return Object.keys(P.cast).filter((id) => P.cast[id].includes(i));
  },

  /** 배역이 빈 곳이 있나 — 시작 막기 */
  emptyRoles() {
    return P.clip.roles.filter((r) => !P.cast[r.id] || !P.cast[r.id].length);
  },

  linesOf(i) {
    if (P.quick) return P.clip.lines.slice(-1);
    if (P.daily) return P.clip.lines.filter((l) => l.id === P.daily.lineId);   // 오늘의 대사 = 한 줄
    const mine = this.rolesOf(i);
    return P.clip.lines.filter((l) => mine.includes(l.role));
  },

  // 한 줄 더빙은 상대 배우의 원음을 별도 보관한다. 채점·보상에는 직접 녹음한 한 줄만 들어간다.
  async partners(p) {
    const lines = p.clip.lines.slice(0, -1);
    const voices = await Promise.all(lines.map((l) => AudioKit.loadGuide(p.clip.id, l.id)));
    if (voices.some((v) => !v)) return false;
    p.partners = {};
    lines.forEach((l, i) => { p.partners[l.id] = { buffer: voices[i], recAt: l.start + CONFIG.latency }; });
    return true;
  },

  /** p = 볼 판 — 굽기처럼 오래 도는 일은 시작할 때의 판을 넘긴다(그새 P 가 새 판으로 바뀐다) */
  take(line, k, p = P) {
    return (p.partners && p.partners[line.id]) || (p.takes[this.speaker(line, k, p)] || {})[line.id];
  },

  role(id) { return P.clip.roles.find((r) => r.id === id); },
  /** 아직 안 연 장면의 배역 */
  roleIn(clip, id) { return clip.roles.find((r) => r.id === id); },

  /** 시사 막 수 = 한 배역에 붙은 사람 수의 최댓값(VS 면 2막) */
  acts() {
    return Math.max(1, ...Object.values(P.cast).map((a) => a.length));
  },

  /** 막 k 에서 그 대사를 부르는 사람 */
  speaker(line, k, p = P) {
    const a = p.cast[line.role];
    return a[Math.min(k, a.length - 1)];
  },

  /** 사람별 타이밍 % — 녹음한 대사 점수 평균 */
  timing(i) {
    const t = Object.values(P.takes[i] || {});
    if (!t.length) return 0;
    return Math.round((t.reduce((s, x) => s + x.score, 0) / t.length) * 100);
  },

  /** 순위 — 표 많은 순, 같으면 타이밍 */
  ranking() {
    const votes = P.players.map(() => 0);
    for (const v of P.votes) if (v != null) votes[v]++;
    return P.players
      .map((p, i) => ({ i, p, votes: votes[i], timing: this.timing(i) }))
      .sort((a, b) => b.votes - a.votes || b.timing - a.timing);
  },
};

/** 대사를 해야 하는 구간(장면 시각) — 원음에서 **목소리가 난** 구간. line.start~end 는 원음 파일 길이라 끝에 쉼이 약 0.3초 붙는다 */
async function cueOf(clip, line) {
  const v = AudioKit.voiceSpan(await AudioKit.loadGuide(clip.id, line.id));
  return v ? { on: line.start + v.on, off: Math.min(line.end, line.start + v.off) } : { on: line.start, off: line.end };
}

/** 장면 시각으로 바꾼 말소리 구간. 점수와 녹음실 비교 막대에 같은 지연 보정을 쓴다. */
function takeSpan(take) {
  if (!take.span) return null;
  return {
    on: take.recAt + take.span.on - CONFIG.latency,
    off: take.recAt + take.span.off - CONFIG.latency,
  };
}

function scoreTake(cue, take) {
  const span = takeSpan(take);
  if (!span) return 0;
  const err = (Math.abs(span.on - cue.on) + Math.abs(span.off - cue.off)) / 2;
  return Math.max(0, Math.min(1, 1 - err / CONFIG.scoreTolerance));
}

/* 퍼널 계단(dgl.game.json metrics.funnel) — 클립 고름 → 첫 녹음 끝 → 시사 끝 → 다음 클립 */
const funnelTrack = (n, p) => { try { window.DGL && window.DGL.track(n, p || {}); } catch (e) { /* 계측 실패가 판을 막지 않게 */ } };

const Game = {
  home() { Screens.home(); },
  clips(mode) { Party.create(mode); Screens.clips(); },
  async quick(clip, auto = false, dare = null) {   // dare = 목소리 대결에 답하는 판(dare.js)
    let here = UI.token();
    const screen = UI.root().dataset.screen;
    const preview = () => {
      if (UI.token() !== here) return;
      Screens.quickLoad(clip, false);
      here = UI.token();
    };
    // 번들 원음이 바로 열릴 때는 화면을 한 번 더 그리지 않는다.
    if (screen === "quick-load") preview();
    const timer = !screen && setTimeout(preview, 250);
    /* 상대 원음을 받는 동안엔 판(P)을 안 바꾼다 — 그 사이 커튼콜 «목소리 바꾸기»가 빈 배역 판으로 녹음실을 열어
       linesOf(0)[0] 이 undefined → screens-booth «reading 'role'»(지문 c784572687aa8968). 다 받은 뒤 한 번에 갈아 끼운다 */
    const got = { clip };
    const quick = await Party.partners(got);
    if (timer) clearTimeout(timer);
    if (UI.token() !== here) return;
    // 한 줄을 고른 사람에게 원음 한 파일이 없다고 모든 배역을 맡기지 않는다.
    if (!quick) {
      if (!screen || screen === "quick-load") Screens.quickLoad(clip, true);
      else if (!P || !P.advance || P.advance.here !== here) UI.toast(__t('원음을 불러오지 못했어요'), 2400);
      return false;
    }
    const p = Party.create("solo");
    Object.assign(p, { dare, clip, partners: got.partners, quick, auto });
    Game.pickClip(clip);
    return true;
  },
  /** 한 줄 더빙 줄 — 열린 장면을 팩 순서로 돌며 방금 장면 다음 것(이번 실행에서 한 장면은 한 번씩) */
  nextQuickClip(cur) {
    const open = clipOrder().map((i) => CLIPS[i]).filter((c) => Shop.clipOpen(c) && c.lines.length > 1);
    if (open.length < 2) return null;
    if (cur.id === Game._want) Game._want = "";
    const want = Game._want && open.find((c) => c.id === Game._want);   // 방금 연 묶음의 첫 장면(screens-offer.js)
    if (want && want !== cur) return want;
    const seen = (Game._quickSeen = Game._quickSeen || new Set());
    seen.add(cur.id);
    const at = Math.max(0, open.indexOf(cur));
    for (let k = 1; k <= open.length; k++) {
      const c = open[(at + k) % open.length];
      if (!seen.has(c.id)) return c;
    }
    seen.clear();
    return open[(at + 1) % open.length];
  },
  /** 묶음 화면에서 장면을 찍는다 — 늘 새 판(파티면 사람만 이어받는다).
   *  앞 판(P)을 그대로 쓰면 한 줄 더빙의 quick·partners 가 딸려 와, 녹음실이 새 장면의 대사를 앞 장면 상대 원음에서 찾다 죽었다(reading 'buffer' · t-261227-px5p) */
  film(clip) {
    const party = P && P.mode === "party" && !P.adlib && !P.relay && !P.dub ? P.players : null;
    Party.create(party ? "party" : "solo");
    if (party) P.players = party;
    Game.pickClip(clip);
  },
  pickClip(clip) {
    Party.pick(clip);
    funnelTrack("clip_pick", { mode: P.mode, clip: clipTag(clip), daily: P.daily ? 1 : 0 });
    if (P.mode === "solo") Screens.booth(0, 0);
    else Screens.roles();
  },
  startRecording() { P.turn = 0; Screens.handoff(0); },
  /** 사람 i 가 녹음을 마쳤다 */
  doneTurn(i) {
    funnelTrack("take_done", { mode: P.mode, clip: clipTag(P.clip), turn: i, daily: P.daily ? 1 : 0 });
    if (P.quick) return Game.premiere();
    if (P.daily) {
      const take = P.takes[0][P.daily.lineId];
      Screens.dailyDone(Daily.finishLine(P.daily.day, Math.round(take.score * 100)));
      return;
    }
    if (P.mode === "room") { const current = P; Net.flush().then(() => { if (P === current) { Screens.roomWait(); RoomPlay.resend(); } }); return; }
    if (i + 1 < P.players.length && P.mode !== "solo") return Screens.handoff(i + 1);
    if (P.clip.my) funnelTrack("myclip_take", { mode: P.mode, n: P.clip.lines.length });
    Screens.greenroom();
  },
  premiere() { Screens.premiere(0); },
  afterPremiere() {
    if (P.auto && P.completed) {
      Dubs.keep();
      return Screens.curtain();
    }
    P.completed = true;
    if (!P.daily && !P.quick && !P.dub && P.clip && !P.clip.my) {
      const pk = Shop.packOf(P.clip);
      const id = P.clip.id;
      const count = (state.filmed[id] || 0) + 1;
      state.filmed[id] = count;
      state.lastPack = pk.id;
      funnelTrack("pack_film", { pack: pk.id, clip: id, count, owned: +(!!pk.free || Shop.premium() || state.packs.includes(pk.id)), mode: P.mode });
    }
    if (P.clip.pub) Scenes.dubbed(P.clip.pub);
    state.plays++;
    saveState();
    Guest.played(P.clip);
    funnelTrack("show_done", { mode: P.mode, clip: clipTag(P.clip), plays: state.plays });
    Shop.milestone("firstShow", SHOP.earn.firstShow);   // 첫 시사 = 젬 이정표(«쓰는 맛»)
    Daily.bump("show");
    if (P.mode === "room") { Daily.bump("room"); Invite.qualify(); }   // 친구 초대 «진짜 플레이» 문턱 = 방 한 판 시사 끝
    if (P.mode === "solo") { Dubs.keep(); Screens.curtain(); }
    else if (P.mode === "room") Screens.roomVote();
    else Screens.vote(0);
  },
  vote(voter, pick) {
    P.votes[voter] = pick;
    if (voter + 1 < P.players.length) Screens.vote(voter + 1);
    else { Dubs.keep(); Screens.curtain(); }
  },
  /** 커튼콜 → 로비(클립 고르기). 판 경계 = 전면 광고 자리(매 판 · 첫 판 제외 — ads.js) */
  async nextClip(chainOn = false) {
    if (P.dub) { Dubs.back(); return; }   // 내 더빙 다시 보기는 판이 아니다(광고·보상 없음)
    /* 한 줄 더빙 다음 = 다음 장면 한 줄(같은 크기의 판). 예전엔 클립 목록(7~8줄 전부 녹음)으로 튀어
       다음 클립을 누른 사람 284명 중 63명만 둘째 장면을 골랐다(PostHog 12-10~15) — 첫날 둘째 판은 D1 5%→18%+ 갈림길 */
    const here = UI.token();
    // 같은 화면에서 연타하거나 원음만 다시 받아도 판 경계(광고·계측)는 한 번이다.
    const retry = P.advance && P.advance.here === here;
    if (retry && !P.advance.failed) return;
    const canChain = (P.quick || chainOn) && P.mode === "solo" && !P.daily && !P.adlib;
    const chain = retry ? P.advance.clip : canChain ? Game.nextQuickClip(P.clip) : null;
    const step = P.advance = { here, clip: chain, failed: false };
    if (chain) Screens.nextStatus(chain, false);
    if (!retry) {
      funnelTrack("next_clip", { mode: P.mode, plays: state.plays, quick: chain ? 1 : 0 });
      await ADS.afterCurtain();
    }
    if (UI.token() !== here) return;
    if (chain) {
      const started = await Game.quick(chain, true);
      if (!started && UI.token() === here) {
        step.failed = true;
        Screens.nextStatus(chain, true);
      }
      return;
    }
    if (P.clip.pub) return Hub.open("discover");   // 손님 장면 다음 = 손님 장면 목록
    const mode = P.mode;
    const players = P.players;
    Party.create(mode);
    P.players = players;
    Screens.clips();
  },
};

async function boot() {
  UI.bind();
  await loadClips();
  loadAssets();
  await Promise.race([Promise.all([Dubs.load(), MyClips.load()]), new Promise((ok) => setTimeout(ok, 800))]);   // 내 더빙 — 저장소가 늦어도 첫 화면은 뜬다
  Shop.init();
  Scenes.init();   // 손님 장면 — 서버가 켜져 있을 때만 보인다
  REVIEW.watchShare();
  Invite.init();   // 친구 초대 보상 → 젬(키트가 있는 빌드만)
  Shop.on(() => {
  const g = document.getElementById("gemCount"); if (g) g.textContent = Number(state.gems).toLocaleString("ko-KR");
  /* 가격은 켠 뒤 늦게 온다 — 홈이 먼저 그려져 스타터 입구가 빠진 채 남았다. 가격이 오면 홈을 한 번 다시 그린다 */
  const scr = UI.root();
  if (scr && scr.dataset.screen === "home" && scr.dataset.hub === "mine" && !document.querySelector(".starter-entry") && Shop.forSale(SHOP.starter) && !Shop.owned("starter") && state.plays >= 1) Hub.back();
});
  window.DGL && (window.DGL.ctx = () => ({ screen: UI.root().dataset.screen, mode: P && P.mode, clip: clipTag(P && P.clip), plays: state.plays }));
  if (!await Links.arrive()) Hub.start();   // 받은 링크·설치 리퍼러면 그 방·그 이어 더빙·그 장면으로 바로(share.js)
  Links.listen();
  Duel.init();   // 바로 대결 — 서버가 켜져 있을 때만 입구가 선다
  Dare.check();   // 내가 넘긴 대결에 답장이 왔나
}
window.addEventListener("DOMContentLoaded", boot);   // daily.js(Game·Screens 에 얹는 층)까지 읽은 뒤

// PWA: 웹에서만 서비스워커 등록(번들 앱은 localhost 가드로 스킵)
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !/capacitor|localhost|127\.0\.0\.1/.test(location.host + location.protocol)) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
