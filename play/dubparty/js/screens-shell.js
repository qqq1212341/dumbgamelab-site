"use strict";
/* 더빙 파티 — 상용 껍데기 화면: 설정 · 상점 · 잠긴 팩 미리보기.
 * 상점 = core/docs/shop-canon.md A 캐주얼 정본(광고 제거 VIP · 스타터 · 앵커 · 젬 사다리 · 젬으로 확정 구매 · 뽑기 없음).
 * 상품 카드는 스토어가 가격을 준 것만 선다(Shop.forSale) — 웹·로컬엔 젬 쓰기·광고 보기만 선다. */
Object.assign(Screens, {
  /** 설정 — back = 돌아갈 화면 함수 */
  settings(back) {
    Screens._settingsBack = back || Screens._settingsBack || (() => Game.home());
    const st = state.settings;
    const pct = (v) => Math.round(v * 100);
    const slider = (k, label, icon) => `
      <div class="set-row">
        ${UI.icon(icon)}<b>${label}</b>
        <input class="set-range" type="range" min="0" max="100" step="5" value="${pct(st[k])}" data-k="${k}" aria-label="${label}">
        <span class="set-val" id="val-${k}">${pct(st[k])}</span>
      </div>`;
    const canRestore = Shop.forSale(SHOP.premium);
    UI.show("settings", __t('\n      {0}\n      <div class="body scroll">\n        <section class="set-card">\n          <h2 class="set-h">소리</h2>\n          {1}\n          {2}\n        </section>\n        <section class="set-card">\n          <h2 class="set-h">마이크 확인</h2>\n          <div class="set-row">\n            {3}\n            <div class="mic-meter"><div class="bar"><i id="micFill" style="width:0%"></i></div><span class="mic-peak" id="micPeak">--</span></div>\n            <button class="chip chip-btn" data-act="mic" id="micBtn">켜기</button>\n          </div>\n        </section>\n        <section class="set-card">\n          <h2 class="set-h">녹음실</h2>\n          <div class="set-row">\n            {4}<b>가이드 보이스</b>\n            <button class="switch {5}" data-act="guide" role="switch" aria-checked="{6}" aria-label="가이드 보이스"><i></i></button>\n          </div>\n          <div class="set-row">\n            {7}<b>언어</b>\n            <span class="chip lang-chip">한국어</span>\n          </div>\n        </section>\n        <section class="set-card set-links">\n          <button class="btn btn-ghost btn-sm" data-dgl-feedback data-act="feedback">{8}<span>의견 보내기</span></button>\n          {9}\n          <div class="set-legal">\n            <button class="chip chip-btn chip-soft" data-act="privacy">개인정보처리방침</button>\n            <button class="chip chip-btn chip-soft" data-act="terms">이용약관</button>\n          </div>\n        </section>\n        <p class="set-ver">더빙 파티 v{10}{11}</p>\n      </div>\n      <footer class="foot"><button class="btn btn-ghost" data-act="back">뒤로</button></footer>', UI.plaque(__t('설정')), slider("bgm", __t('배경음'), "speaker"), slider("sfx", __t('효과음'), "play"), UI.icon("mic"), UI.icon("speaker"), st.guide ? "on" : "", st.guide, UI.icon("chat"), UI.icon("chat"), canRestore ? __t('<button class="btn btn-ghost btn-sm" data-act="restore">구매 복원</button>') : "", SHOP.version, Shop.premium() ? __t(' · 프리미엄') : ""), {
      back: () => { micOff(); const b = Screens._settingsBack; Screens._settingsBack = null; b(); },
      guide: (el) => {
        st.guide = !st.guide;
        saveState();
        el.classList.toggle("on", st.guide);
        el.setAttribute("aria-checked", String(st.guide));
      },
      mic: () => (meter ? micOff() : micOn()),
      feedback: () => { micOff(); if (window.DGL_FEEDBACK) DGL_FEEDBACK.open(); },
      restore: async () => {
        const r = await Shop.restore();
        UI.toast(r === "restored" ? __t('구매를 되찾았어요') : r === "none" ? __t('되찾을 구매가 없어요') : __t('스토어에 연결하지 못했어요'));
      },
      privacy: () => openLink(SHOP.privacy),
      terms: () => openLink(SHOP.terms),
      lang: (el) => setLang(el.dataset.lang),
    });
    langPicker();
    UI.root().querySelectorAll(".set-range").forEach((r) => {
      r.addEventListener("input", () => {
        st[r.dataset.k] = +r.value / 100;
        document.getElementById("val-" + r.dataset.k).textContent = r.value;
        Sound.volumes();
      });
      r.addEventListener("change", () => { saveState(); if (r.dataset.k === "sfx") Sound.sfx("tap"); });
    });

    /* 마이크 입력 막대 — 이 화면에 있는 동안만 잰다(화면이 바뀌면 UI.token 이 달라져 멈춘다).
     * ★ 2026-12-17 비정상 종료(t-261217-761z · 램 2.7GB lowram 안드로이드 · 설정 화면 «듣는 중» 채로 의견 창 → 저메모리 강제 종료):
     *   막대는 끌 길이 없었고 의견 창·앱 내림·오래 둠에도 마이크 잡음 처리 + 매 프레임 루프를 계속 돌렸다.
     *   → 다시 누르면 끈다 · 의견 창을 열거나 앱을 내리면 끈다 · 30초 뒤 저절로 끈다 · 끌 때 마이크 트랙도 놓는다. */
    let meter = null;
    const MIC_METER_MS = 30000;
    function micOff() {
      if (!meter) return;
      cancelAnimationFrame(meter.raf);
      clearTimeout(meter.timer);
      document.removeEventListener("visibilitychange", meter.onHide);
      try { meter.src.disconnect(); } catch (e) { /* 이미 끊김 */ }
      const btn = meter.btn;
      meter = null;
      AudioKit.releaseMic();
      if (btn && btn.isConnected) { btn.textContent = btn.dataset.onLabel || btn.textContent; btn.removeAttribute("aria-pressed"); }
      const fill = document.getElementById("micFill");
      if (fill) fill.style.width = "0%";
    }
    async function micOn() {
      if (meter) return;
      const btn = document.getElementById("micBtn");
      if (!btn.dataset.onLabel) btn.dataset.onLabel = btn.textContent;
      const here = UI.token();
      try { await AudioKit.ensureMic(); } catch (e) { if (UI.token() === here) UI.micHelp(e, btn.closest(".set-row")); return; }
      if (UI.token() !== here || meter) return;
      const c = AudioKit.ac();
      const src = c.createMediaStreamSource(AudioKit.stream());
      const an = c.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
      const buf = new Float32Array(an.fftSize);
      const fill = document.getElementById("micFill");
      const peakEl = document.getElementById("micPeak");
      let peak = 0;
      btn.textContent = __t('듣는 중');
      btn.setAttribute("aria-pressed", "true");
      const onHide = () => { if (document.hidden) micOff(); };
      document.addEventListener("visibilitychange", onHide);
      meter = { src, raf: 0, btn, onHide, timer: setTimeout(micOff, MIC_METER_MS) };
      const tick = () => {
        if (!meter) return;
        if (UI.token() !== here) { micOff(); return; }
        an.getFloatTimeDomainData(buf);
        let s = 0;
        for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
        const rms = Math.sqrt(s / buf.length);
        const lv = Math.max(0, Math.min(1, (20 * Math.log10(rms + 1e-6) + 60) / 54));   // -60dB → 0 · -6dB → 1
        peak = Math.max(peak * 0.985, lv);
        fill.style.width = `${Math.round(lv * 100)}%`;
        peakEl.textContent = `${Math.round(peak * 100)}`;
        meter.raf = requestAnimationFrame(tick);
      };
      tick();
    }
  },

  /** 상점 — place = 들어온 자리(entry·chip·shop·after_ad) */
  shop(back, place = "chip") {
    Screens._shopBack = back || Screens._shopBack || (() => Game.home());
    const sale = (id) => Shop.forSale(id) || Shop.waiting(id);
    /* 가격이 아직 안 온 칸 — 사라지지 않고 «다시 받기»로 선다 */
    const act = (id) => (Shop.forSale(id) ? "buy" : "reprice");
    const cost = (id) => (Shop.forSale(id) ? UI.esc(Shop.price(id)) : UI.icon("retry"));
    const prem = Shop.premium();
    const cards = [];
    if (!Shop.allPacks() && sale(SHOP.starter) && !Shop.owned("starter")) {
      cards.push(offer("starter", "offer-starter", __t('스타터'), [`${UI.icon("gem")}${SHOP.starterGems}`, __t('{0}다시 녹음 +1', UI.icon("retry"))], SHOP.starter, "first"));
    }
    if (!Shop.allPacks() && sale(SHOP.premium) && !prem) cards.push(offer("premium", "offer-vip", __t('프리미엄'), [__t('광고 제거'), __t('전 팩'), __t('방 친구도 팩')], SHOP.premium));
    if (!Shop.allPacks() && sale(SHOP.anchor) && !Shop.owned("anchor")) cards.push(offer("anchor", "offer-vip", __t('올스타 패키지'), [__t('광고 제거'), __t('전 팩'), `${UI.icon("gem")}${SHOP.anchorGems.toLocaleString("ko-KR")}`], SHOP.anchor, "best"));
    const gemTiles = SHOP.gems.filter((g) => sale(g.id)).map((g) => `
      <button class="gem-tile" data-act="${act(g.id)}" data-id="${g.id}" ${Shop.forSale(g.id) ? "" : `aria-label="${__t('다시 시도')}"`}>
        ${state.gemFirst[g.id] ? "" : __t('<span class="tag tag-x2">첫 구매 2배</span>')}
        <img class="gem-art" src="${IMG("ic-gem")}" alt="">
        <b>${g.n.toLocaleString("ko-KR")}</b>
        <span class="price">${cost(g.id)}</span>
      </button>`).join("");
    const adLeft = ADS.gemsLeft();
    const free = ADS.ready() ? __t('\n      <button class="free-row" data-act="adgems" {0}>\n        {1}<span class="free-txt"><b>무료 젬 +{2}</b><span>오늘 {3}/{4}</span></span>\n        <span class="chip">{5}</span>\n      </button>', adLeft ? "" : 'aria-disabled="true"', UI.icon(prem ? "gem" : "ad", "free-ic"), SHOP.earn.ad, adLeft, SHOP.earn.adPerDay, prem ? __t('받기') : __t('광고 보기')) : "";
    const packRows = PACKS.filter((p) => !p.free).map((p) => {
      const isOpen = Shop.open(p) && !Shop.dayOnly(p);
      return __t('<div class="pack-row">\n        <span class="pack-cover"><img src="{0}" alt="">{1}</span>\n        <span class="pack-txt"><b>{2}</b><span>클립 {3}편</span></span>\n        {4}\n      </div>', IMG(p.cover || CLIPS.find((c) => c.id === p.clips[0]).cuts[0].img), isOpen ? "" : __t('<img class="lock-badge" src="{0}" alt="잠김">', IMG("ic-lock")), UI.esc(p.name), p.clips.length, isOpen ? __t('<span class="chip">열림</span>') : `<button class="btn btn-blue btn-sm" data-act="packgem" data-id="${p.id}" ${state.gems >= p.gems ? "" : 'aria-disabled="true" data-why="gems"'}>${UI.icon("gem")}<span>${p.gems}</span></button>`);
    }).join("");
    if (cards.length) Shop.track("iap_view", { product: "shop", place });
    const next = PACKS.find((p) => !Shop.open(p));
    if (next) Shop.gemView("shop", "pack_" + next.id, next.gems);
    UI.show("shop", __t('\n      {0}\n      <div class="shop-wallet"><span class="gem-chip big">{1}<b id="gemCount">{2}</b></span>{3}</div>\n      <div class="body scroll">\n        {4}\n        {5}\n        {6}\n        <h2 class="shop-h">클립 팩</h2>\n        {7}\n        {8}\n      </div>\n      <footer class="foot"><button class="btn btn-ghost" data-act="back">뒤로</button></footer>', UI.plaque(__t('상점')), UI.icon("gem"), Number(state.gems).toLocaleString("ko-KR"), prem ? __t('<span class="chip chip-vip">프리미엄</span>') : "", cards.join(""), gemTiles ? __t('<h2 class="shop-h">젬</h2><div class="gem-grid">{0}</div>', gemTiles) : "", free, packRows, sale(SHOP.premium) ? __t('<button class="chip chip-btn chip-soft restore" data-act="restore">구매 복원</button>') : ""), {
      back: () => { const b = Screens._shopBack; Screens._shopBack = null; b(); },
      buy: async (el) => {
        const r = await Shop.buy(el.dataset.id, place);
        if (r === "purchased") UI.toast(__t('고마워요!'));
        else if (r === "pending") UI.toast(__t('결제 승인을 기다려요'));
        else if (r === "failed") UI.toast(__t('결제하지 못했어요'));
        else if (r === "unavailable") UI.toast(__t('스토어에 연결하지 못했어요'));
        Screens.shop(null, place);
      },
      reprice: async (el) => {
        if (el.dataset.busy) return;
        el.dataset.busy = 1;
        const token = UI.token(), got = await Shop.refresh();
        if (UI.token() !== token) return;
        delete el.dataset.busy;
        if (got) Screens.shop(null, place); else UI.toast(__t('스토어에 연결하지 못했어요'));
      },
      adgems: async () => { if (await ADS.gems()) UI.toast(__t('젬 +{0}', SHOP.earn.ad)); Screens.shop(null, place); },
      packgem: (el) => {
        const p = Shop.pack(el.dataset.id);
        if (!Shop.buyPack(p.id, "shop")) return;
        UI.toast(__t('{0} 열림', p.name));
        Screens.shop(null, place);
      },
      restore: async () => { const r = await Shop.restore(); UI.toast(r === "restored" ? __t('구매를 되찾았어요') : r === "none" ? __t('되찾을 구매가 없어요') : __t('스토어에 연결하지 못했어요')); Screens.shop(null, place); },
    });

    /* 켤 때 못 받은 가격이 지금 오면 상품 칸을 다시 세운다 */
    const here = UI.token();
    Shop.refresh().then((got) => { if (got && UI.token() === here) Screens.shop(null, place); });

    // 첫 팩을 살 수 있을 때는 현금 상품보다 먼저 선택지를 보여 준다.
    const body = UI.root().querySelector(".body");
    const rows = body.querySelectorAll(".pack-row");
    if (body.querySelector('[data-act="packgem"]:not([aria-disabled])')) {
      body.prepend(rows[0].previousElementSibling, ...rows);
    }

    /** 그림 오퍼 카드 — 상품 하나 · 담긴 것 칩 · 현지 가격 단추 */
    function offer(key, art, name, items, id, tag) {
      return `<div class="offer offer-${key}">
        ${tag === "best" ? `<span class="tag tag-best">BEST</span>` : tag === "first" ? __t('<span class="tag tag-x2">한 번만</span>') : ""}
        <img class="offer-art" src="${IMG(art)}" alt="">
        <div class="offer-txt"><b>${name}</b><span class="chips">${items.map((t) => `<span class="chip">${t}</span>`).join("")}</span></div>
        <button class="btn btn-gold btn-sm offer-buy" data-act="${act(id)}" data-id="${id}" ${Shop.forSale(id) ? "" : `aria-label="${__t('다시 시도')}"`}>${cost(id)}</button>
      </div>`;
    }
  },

  /** 잠긴 팩 — 무엇(미리보기 장면·클립 목록)·어떻게(광고로 오늘·젬으로 영구·프리미엄) */
  pack(id, back) {
    const p = Shop.pack(id);
    Screens._packBack = back || Screens._packBack || (() => Screens.clips());
    const clips = p.clips.map((cid) => CLIPS.find((c) => c.id === cid)).filter(Boolean);
    const clip = clips[0];
    const tid = Shop.trial(p);
    const shut = !Shop.open(p);
    const rows = clips.map((c) => {
      const free = c.id === tid;
      return __t('<{0} class="pack-clip {1}" data-id="{10}"><span class="pack-cover"><img src="{2}" alt="">{11}</span>\n      <span class="pack-txt">{3}<b>{4}</b><span class="chips"><span class="chip">{5}0:{6}</span><span class="chip">역할 {7}인</span></span></span>{8}</{9}>', free ? 'button data-act="trial"' : "div", free ? "pack-clip-free" : "", IMG(c.cuts[0].img), free ? __t('<span class="tag tag-free">무료 체험</span>') : "", UI.esc(c.title), UI.icon("clock"), String(Math.round(c.dur)).padStart(2, "0"), c.roles.length, free ? UI.icon("play", "pack-trial-go") : "", free ? "button" : "div", c.id, shut && !free && !Shop.clipOpen(c) ? `<img class="lock-badge" src="${IMG("ic-lock")}" alt="">` : "");
    }).join("");
    const adOk = ADS.ready() && !Shop.premium();
    const acts = {};
    if (shut) Shop.gemView("pack", "pack_" + p.id, p.gems);
    UI.show("pack", __t('\n      {0}\n      <div class="body scroll">\n        {1}\n        <div class="sub-line" id="subLine"></div>\n        {2}\n      </div>\n      <footer class="foot foot-col pack-foot">\n        <div class="unlock-col">\n          {3}\n          <button class="btn btn-gold" data-act="gems" {4}>{5}<span>{6}으로 계속 열기</span></button>\n          {7}\n          <span class="gem-have">{8}{9}</span>\n        </div>\n        <button class="btn btn-ghost" data-act="back">뒤로</button>\n      </footer>', UI.plaque(p.name), UI.marquee(__t('<img class="scene" id="sceneImg" src="{0}" alt="">\n          <div class="scene-hud"><span class="chip">{1}잠김</span><button class="chip chip-btn" data-act="preview" id="pvBtn">{2}미리 보기</button></div>', IMG(clip.cuts[0].img), UI.icon("lock"), UI.icon("play")), "sm"), rows, adOk ? __t('<button class="btn btn-blue" data-act="ad">{0}<span>광고 보고 오늘 열기</span></button>', UI.icon("ad")) : "", state.gems >= p.gems ? "" : 'aria-disabled="true" data-why="gems"', UI.icon("gem"), p.gems, Shop.forSale(SHOP.premium) ? __t('<button class="btn btn-ghost" data-act="vip"><img class="ic" src="{0}" alt=""><span>프리미엄 · 전 팩 {1}</span></button>', IMG("offer-vip"), UI.esc(Shop.price(SHOP.premium))) : "", UI.icon("gem"), Number(state.gems).toLocaleString("ko-KR")), Object.assign(acts, {
      topup: () => Screens.shop(() => (Shop.open(p) ? done(true) : Screens.pack(p.id)), "pack"),
      back: () => done(false),
      preview: () => preview(),
      /* 체험 1편 — 잠긴 채로 바로 한 판 */
      trial: () => { const c = CLIPS.find((x) => x.id === tid); if (typeof P === "undefined" || !P || P.mode === "room") Party.create("solo"); Game.pickClip(c); },
      ad: async () => { const here = UI.token(); if (await ADS.rewarded("pack_day")) { Shop.dayPack(p.id); if (UI.token() === here) owned(true); } },
      gems: (el) => { if (el.dataset.busy) return; el.dataset.busy = 1; if (Shop.buyPack(p.id)) owned(false); else delete el.dataset.busy; },
      vip: () => Screens.shop(() => (Shop.open(p) ? done(true) : Screens.pack(p.id)), "pack"),
    }));
    const pay = UI.root().querySelector('[data-act="gems"]');
    if (state.gems < p.gems && (SHOP.gems.some((g) => Shop.forSale(g.id)) || (ADS.ready() && ADS.gemsLeft()))) {
      pay.dataset.act = "topup";
      pay.removeAttribute("aria-disabled");
      pay.innerHTML = UI.icon("gem") + "<span>" + p.gems + " · " + UI.esc(__t('상점')) + " ›</span>";
    }
    function done() { const b = Screens._packBack; Screens._packBack = null; b(); }
    /** 연 순간 — 같은 화면에서 자물쇠가 차례로 풀리고 «소장» 도장이 찍힌다 · 아래는 다음에 찍을 대본 한 편으로 바로 */
    function owned(day) {
      Scene.stop();
      if (typeof Sound !== "undefined") Sound.sfx("curtain");
      const r = UI.root();
      r.classList.add("pack-owned");
      const title = r.querySelector(".plaque-title");
      if (title) title.textContent = day ? __t('{0} · 오늘 열림', p.name) : __t('{0} · 소장', p.name);
      const hud = r.querySelector(".scene-hud .chip");
      if (hud) hud.innerHTML = day ? __t('{0}오늘 하루', UI.icon("clock")) : __t('{0}내 대본', UI.icon("stamp"));
      const seats = Math.max(2, typeof P !== "undefined" && P && P.players ? P.players.length : 2);
      const nxt = clips.find((c) => !state.filmed[c.id] && c.roles.length <= seats) || clips.find((c) => !state.filmed[c.id]) || clips[0];
      r.querySelectorAll(".pack-clip").forEach((el, i) => {
        el.style.setProperty("--d", `${0.25 + i * 0.16}s`);
        el.classList.add("unlocking");
        el.classList.toggle("pack-clip-next", clips[i] === nxt);
        el.insertAdjacentHTML("beforeend", `<span class="own-stamp">${state.filmed[clips[i].id] ? __t('찍음') : __t('소장')}</span>`);
        el.dataset.act = "film";
      });
      const foot = r.querySelector(".pack-foot");
      foot.innerHTML = `<button class="btn btn-gold btn-wide next-film" data-act="film" data-id="${nxt.id}"><span class="next-thumb"><img src="${IMG(nxt.cuts[0].img)}" alt=""></span><span class="next-txt"><small>${__t('다음 촬영')}</small><b>${UI.esc(nxt.title)}</b></span>${UI.icon("mic")}</button>
        <button class="btn btn-ghost" data-act="list">${__t('대본 목록')}</button>`;
      acts.film = (el) => { const c = CLIPS.find((x) => x.id === el.dataset.id); if (!c) return; if (typeof P === "undefined" || !P || P.mode === "room") Party.create("solo"); Game.pickClip(c); };
      acts.list = () => done();
      acts.back = () => done();
    }
    /** 원음 그대로 한 번 — 무엇이 들어 있나 */
    async function preview() {
      const btn = document.getElementById("pvBtn");
      btn.setAttribute("aria-disabled", "true");
      const here = UI.token();
      const bufs = await Promise.all(clip.lines.map((l) => AudioKit.loadGuide(clip.id, l.id)));
      if (UI.token() !== here) return;
      const sounds = clip.lines.map((l, i) => (bufs[i] ? { buffer: bufs[i], t: l.start } : null)).filter(Boolean);
      const sub = document.getElementById("subLine");
      Scene.play(clip, 0, clip.dur, {
        img: document.getElementById("sceneImg"), sounds,
        onTick: (t) => { const l = clip.lines.find((x) => t >= x.start - 0.1 && t <= x.end + 0.2); sub.textContent = l ? l.text : ""; },
        onEnd: () => { btn.removeAttribute("aria-disabled"); sub.textContent = ""; },
        onAbort: () => btn.removeAttribute("aria-disabled"),
      });
    }
  },
});

/* 화면 언어 고르기 — 예전 칩은 글자뿐이라 스페인어 폰(영어로 뜸) 손님이 «English» 를 열 번 넘게 눌러도 아무 일이 없었다(t-261215-lp7b).
 * 고르면 dgl.lang 에 적고 다시 띄운다(i18n.js 가 저장값을 먼저 읽는다). 이름은 그 언어로 쓴다 —
 * 한국어 이름은 사전 키와 같아서 DOM 번역층이 바꾸지 않게 끝에 폭 없는 글자를 단다. */
/** 한국어의 자기 이름 — 옮기지 않는 말이라 사전 문구로 두지 않고 브라우저 언어표에서 읽는다(없는 옛 웹뷰 = Korean) */
function koName() { try { return new Intl.DisplayNames(["ko"], { type: "language" }).of("ko") || "Korean"; } catch (e) { return "Korean"; } }
const LANG_OPTIONS = [["ko", koName() + "\u200b"], ["en", "English"], ["ja", "日本語"], ["pt-BR", "Português"], ["tr", "Türkçe"], ["es", "Español"]];
function langPicker() {
  const chip = UI.root().querySelector(".set-row .lang-chip");
  if (!chip) return;
  const box = document.createElement("div");
  box.className = "lang-pick";
  box.setAttribute("role", "radiogroup");
  for (const [code, name] of LANG_OPTIONS) {
    const b = document.createElement("button");
    b.className = "chip chip-btn lang-opt" + (code === LANG ? " on" : "");
    b.dataset.act = "lang";
    b.dataset.lang = b.lang = code;
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", String(code === LANG));
    b.textContent = name;
    box.append(b);
  }
  chip.closest(".set-row").after(box);
  chip.remove();
}
function setLang(code) {
  if (!code || code === LANG) return;
  try { localStorage.setItem("dgl.lang", code); } catch (e) { /* 저장 못 하면 주소로 */ }
  const u = new URL(location.href);
  u.searchParams.delete("room");
  if (u.searchParams.has("lang")) u.searchParams.set("lang", code);
  location.replace(u.toString());
}

/** 바깥 주소 — 앱은 시스템 브라우저로.
 * ★ 2026-12-16(t-261216-bn4h · iOS): Browser.open 은 Promise 다 — 앞 창(개인정보처리방침)이 덜 닫힌 채 이용약관을 누르면
 *   iOS 플러그인이 «Unable to display URL» 로 거절하고, 받는 곳이 없어 처리 안 된 오류로 떨어지며 약관이 안 열렸다.
 *   → 거절되면 남은 창을 닫고 한 번 더 · 그래도 안 되면 웹 창으로. */
async function openLink(url) {
  const B = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Browser;
  if (B && B.open) {
    try { await B.open({ url }); return; } catch (e) { /* 남은 창 닫고 한 번 더 */ }
    try { if (B.close) await B.close(); } catch (e) { /* 닫을 창이 없다 */ }
    try { await B.open({ url }); return; } catch (e) { /* 아래 */ }
  }
  try { window.open(url, "_blank", "noopener"); } catch (e) { /* 열 길이 없다 */ }
}
