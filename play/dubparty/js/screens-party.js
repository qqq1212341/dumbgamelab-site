"use strict";
/* 더빙 파티 — 판 앞뒤 화면: 홈 · 클립 고르기 · 배역 나누기(파티룸) · 차례 넘기기 · 대기실 */
const Screens = {};

Object.assign(Screens, {
  home() { Hub.open("home"); },

  /** 스타터 메인 화면 입구 — 스토어가 가격을 줄 때만 · 첫 시사 뒤부터 · 사면 사라진다(shop-canon «노출 자리» 1) */
  starterEntry(place = "entry") { // @shop-starter-entry
    if (Shop.allPacks() || !Shop.forSale(SHOP.starter) || Shop.owned("starter") || state.plays < 1) return "";
    Shop.track("iap_view", { product: SHOP.starter, place });
    return __t('<button class="starter-entry" data-act="starter">\n      <img class="starter-art" src="{0}" alt="">\n      <span class="starter-txt"><b>스타터</b><span class="chips"><span class="chip">{1}{2}</span><span class="chip">{3}</span></span></span>\n      <span class="btn btn-gold btn-sm">{4}</span>\n    </button>', IMG("offer-starter"), UI.icon("gem"), SHOP.starterGems, __t('{0}다시 녹음 +1', UI.icon("retry")), UI.esc(Shop.price(SHOP.starter)));
  },

  clips() {
    const card = (c) => {
      const i = CLIPS.indexOf(c);
      const pk = Shop.packOf(c);
      const locked = !Shop.open(pk);
      return __t('\n      <button class="clip-card {0}" data-act="{1}" data-i="{2}" data-pack="{3}">\n        <span class="clip-thumb"><img src="{4}" alt="">{5}</span>\n        <span class="clip-meta">\n          <b>{6}</b>\n          <span class="chips">\n            <span class="chip">{7}0:{8}</span>\n            <span class="chip">{9}{10}</span>\n            <span class="chip">역할 {11}인</span>\n          </span>\n        </span>\n      </button>', locked ? "locked" : "", locked ? "locked" : "pick", i, pk.id, IMG(c.cuts[0].img), locked ? __t('<img class="lock-badge" src="{0}" alt="잠김">', IMG("ic-lock")) : "", UI.esc(c.title), UI.icon("clock"), String(Math.round(c.dur)).padStart(2, "0"), UI.icon("chat"), c.lines.length, c.roles.length);
    };
    const listOf = (pk) => pk.clips.map((id) => CLIPS.find((c) => c.id === id)).filter(Boolean);
    const openPacks = PACKS.filter((pk) => Shop.open(pk)).sort((a, b) => (b.id === state.lastPack) - (a.id === state.lastPack));   // 방금 연·마지막에 찍은 팩이 맨 위
    const shut = PACKS.filter((pk) => !Shop.open(pk));
    const head = (pk, n) => __t('<div class="pack-head"><b>{0}</b><span>{1}편</span>{2}</div>', UI.esc(pk.name), n, Shop.dayOnly(pk) ? __t('<span class="chip chip-day">오늘</span>') : "");
    const fold = (pk) => {
      const t = CLIPS.find((c) => c.id === Shop.trial(pk));
      return __t('<div class="pack-fold">\n        <button class="pack-fold-art" data-act="locked" data-pack="{0}" aria-label="{1}" style="background-image:linear-gradient(rgba(18,12,46,.35),rgba(18,12,46,.35)),url({2})">\n          <span class="pack-fold-cap"><img class="ic" src="{3}" alt=""><b>{4}</b><span class="chip">{5}편</span></span>\n        </button>\n        {6}\n      </div>', pk.id, UI.esc(pk.name), IMG(pk.cover || listOf(pk)[0].cuts[0].img), IMG("ic-lock"), UI.esc(pk.name), listOf(pk).length + "편 · 추가 " + (pk.clips.length - 1), t ? __t('<button class="pack-trial" data-act="pick" data-i="{0}">\n          <span class="clip-thumb"><img src="{1}" alt=""></span>\n          <span class="pack-trial-txt"><span class="tag tag-free">무료 체험</span><b>{2}</b></span>\n          {3}\n        </button>', CLIPS.indexOf(t), IMG(t.cuts[0].img), UI.esc(t.title), UI.icon("play", "pack-trial-go")) : "");
    };
    const seats = Math.max(2, P.players.length);
    const unseen = openPacks.flatMap(listOf).filter(c => !state.filmed[c.id] && c.roles.length <= seats);
    const score = c => (Shop.packOf(c).id === state.lastPack ? 10 : 0) + c.roles.length;
    const next = state.lastPack && unseen.sort((a, b) => score(b) - score(a))[0];
    const suggestion = next ? card(next) : "";
    const cards = (next ? '<div class="pack-head"><b>' + __t('다음 촬영 · 미촬영') + '</b></div>' + suggestion : "") + openPacks.map((pk) => head(pk, listOf(pk).length) + listOf(pk).map(card).join("")).join("")
      + (shut.length ? __t('<div class="pack-head"><b>더 많은 팩</b><span>{0}팩</span></div>{1}', shut.length, shut.map(fold).join("")) : "");
    UI.show("clips", __t('\n      {0}\n      <div class="body scroll">{1}</div>\n      <footer class="foot"><button class="btn btn-ghost" data-act="back">홈</button></footer>', UI.plaque(__t('클립 고르기')), cards), {
      pick: (el) => Game.pickClip(CLIPS[+el.dataset.i]),
      locked: (el) => Screens.pack(el.dataset.pack, () => Screens.clips()),
      back: () => Hub.back(),
    });
  },

  roles() {
    const clip = P.clip;
    const roleCards = clip.roles.map((r) => {
      const who = P.cast[r.id];
      const n = clip.lines.filter((l) => l.role === r.id).length;
      const faces = who.length > 1
        ? `${UI.av(P.players[who[0]], "sm")}<b class="vs">VS</b>${UI.av(P.players[who[1]], "sm")}`
        : who.length ? `${UI.av(P.players[who[0]], "sm")}<span class="who">${UI.esc(P.players[who[0]].name)}</span>` : __t('<span class="who empty">빈 배역</span>');
      return __t('<div class="role-card role-{0}">\n        <span class="chip chip-top">{1}대사 {2}</span>\n        <span class="role-face" style="background-image:url({3});background-position:{4}% {5}%"></span>\n        <b class="role-name">{6}</b>\n        <span class="role-who">{7}</span>\n      </div>', r.id, UI.icon("chat"), n, IMG(r.portrait.img), r.portrait.x, r.portrait.y, UI.esc(r.name), faces);
    }).join("");
    const players = P.players.map((p, i) => __t('\n      <div class="player">\n        <button class="player-face" data-act="face" data-i="{0}" aria-label="얼굴 바꾸기">{1}</button>\n        <input class="player-name" data-i="{2}" maxlength="6" value="{3}" aria-label="이름">\n        <button class="chip chip-btn" data-act="role" data-i="{4}">{5}</button>\n        {6}\n      </div>', i, UI.av(p), i, UI.esc(p.name), i, UI.esc(Party.role(Party.rolesOf(i)[0]).short), P.players.length > CONFIG.minPlayers ? __t('<button class="chip chip-btn chip-soft" data-act="drop" data-i="{0}">빼기</button>', i) : "")).join("");
    const empty = Party.emptyRoles().length > 0;
    UI.show("roles", __t('\n      {0}\n      {1}\n      <div class="body scroll">\n        {2}\n        <div class="roles">{3}</div>\n        <div class="players">{4}\n          {5}\n        </div>\n      </div>\n      <footer class="foot">\n        <button class="btn btn-ghost" data-act="back">뒤로</button>\n        <button class="btn btn-gold btn-wide" data-act="go" {6}>시작</button>\n      </footer>', UI.plaque(__t('파티룸')), UI.steps(0), UI.marquee(__t('<img class="scene" src="{0}" alt="">\n          <div class="scene-cap"><b>{1}</b><span class="chip">역할 {2}인</span><span class="chip">{3}0:{4}</span></div>', IMG(clip.cuts[0].img), UI.esc(clip.title), clip.roles.length, UI.icon("clock"), String(Math.round(clip.dur)).padStart(2, "0")), "sm"), roleCards, players, P.players.length < CONFIG.maxPlayers ? __t('<button class="btn btn-ghost btn-sm" data-act="add">배우 더하기 {0}/{1}</button>', P.players.length, CONFIG.maxPlayers) : "", empty ? 'aria-disabled="true"' : ""), {
      face: (el) => {
        const p = P.players[+el.dataset.i];
        const used = P.players.map((q) => q.av);
        let a = p.av;
        do { a = (a + 1) % AVATARS.length; } while (used.includes(a) && a !== p.av);
        if (p.name === AVATARS[p.av].name) p.name = AVATARS[a].name;
        p.av = a;
        Screens.roles();
      },
      role: (el) => { Party.cycleRole(+el.dataset.i); Screens.roles(); },
      drop: (el) => {
        P.players.splice(+el.dataset.i, 1);
        P.takes = P.players.map(() => ({}));
        P.retries = P.players.map(() => Shop.retries());
        Party.autoCast();
        Screens.roles();
      },
      add: () => {
        const used = P.players.map((q) => q.av);
        const a = AVATARS.findIndex((_, k) => !used.includes(k));
        P.players.push({ name: AVATARS[a].name, av: a });
        P.takes = P.players.map(() => ({}));
        P.retries = P.players.map(() => Shop.retries());
        Party.autoCast();
        Screens.roles();
      },
      back: () => Screens.clips(),
      go: () => Game.startRecording(),
    });
    UI.root().querySelectorAll(".player-name").forEach((inp) => {
      inp.addEventListener("input", () => { P.players[+inp.dataset.i].name = inp.value.trim() || AVATARS[P.players[+inp.dataset.i].av].name; });
    });
  },

  /** 폰 넘기기 — 다음 사람에게는 자기 첫 대사 장면만 보인다 */
  handoff(i) {
    P.turn = i;
    const p = P.players[i];
    const lines = Party.linesOf(i);
    const first = lines[0];
    const role = Party.role(first.role);
    UI.show("handoff", __t('\n      {0}\n      {1}\n      <div class="body center">\n        {2}\n        <div class="handoff-who">{3}<b>{4} 배우님 차례예요</b>\n          <span class="chips"><span class="chip">{5}</span><span class="chip">{6}대사 {7}</span><span class="chip">{8}/{9}</span></span>\n        </div>\n        {10}\n      </div>\n      <footer class="foot"><button class="btn btn-gold btn-wide" data-act="go">{11}<span>큐!</span></button></footer>', UI.plaque(__t('폰 넘기기')), UI.steps(1), UI.castLine(i), UI.av(p, "xl"), UI.esc(p.name), UI.esc(role.name), UI.icon("chat"), lines.length, i + 1, P.players.length, UI.marquee(`<img class="scene" src="${IMG(Scene.cutAt(P.clip, first.start))}" alt="">`, "sm"), UI.icon("mic")), {
      go: () => Screens.booth(i, 0),
    });
  },

  /** 대기실 — 사람마다 녹음 진행 카드(n/전체 줄·끝 표지) + 기다리는 동안 미니게임 입구 */
  greenroom() {
    if (P.mode === "room") return Screens.roomWait();
    const done = P.players.filter((_, i) => Object.keys(P.takes[i]).length >= Party.linesOf(i).length).length;
    const cards = P.players.map((p, i) => {
      const n = Object.keys(P.takes[i]).length;
      const all = Party.linesOf(i).length;
      const ok = n >= all;
      const role = Party.rolesOf(i).map((id) => UI.esc(Party.role(id).short)).join(" · ");
      return `<div class="gr-card ${ok ? "fin" : ""}">
        ${UI.av(p)}
        <div class="gr-txt"><b>${UI.esc(p.name)}</b><span>${role}</span></div>
        <span class="gr-tag ${ok ? "tag-ok" : "tag-rec"}">${ok ? __t('녹음 끝') : __t('녹음 중')}</span>
        <div class="gr-bar"><div class="bar"><i style="width:${Math.round((n / all) * 100)}%"></i></div><b>${n}/${all}</b></div>
      </div>`;
    }).join("");
    UI.show("greenroom", __t('\n      {0}\n      {1}\n      <div class="body scroll">\n        <div class="gr-head"><b>{2}/{3}</b><span>녹음 끝 · 시사에서 처음 같이 들어요</span></div>\n        <div class="gr-cards">{4}</div>\n        <button class="mini-card" data-act="mini">\n          <img class="mini-art" src="{5}" alt="">\n          <span class="mini-txt"><b>팝콘 잡기</b><span>시사 전에 한 판 · 최고 {6}개</span></span>\n          {7}\n        </button>\n      </div>\n      <footer class="foot"><button class="btn btn-gold btn-wide" data-act="go">{8}<span>시사 시작</span></button></footer>', UI.plaque(__t('대기실')), UI.steps(2), done, P.players.length, cards, IMG("bucket"), state.popBest, UI.icon("play", "mini-go"), UI.icon("play")), {
      mini: () => Screens.popcorn(),
      go: () => Game.premiere(),
    });
  },
});
