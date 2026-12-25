"use strict";
/* 더빙 파티 — 지갑·팩 잠금·인앱 결제 한 곳. 화면은 Shop.* 만 부른다.
 * 결제 = 공용 플러그인 core/native/capacitor-store(`Capacitor.Plugins.DglStore` · iOS StoreKit 2 · 안드로이드 Play Billing) — 0913Sample src/premium.js 와 같은 얇은 층.
 * ★ 스토어가 가격을 돌려준 상품만 판다(@shop-price) — 웹·로컬엔 상품 카드가 안 선다(눌러도 아무 일 없는 단추 금지). 젬으로 사기·광고 보기는 웹에서도 선다.
 * ★ «구매 복원»은 상점·설정에 늘 보인다(애플 3.1.1). 거래는 서버 장부(iap-validator /ledger)에 한 번 보낸다.
 * ★ 젬(소모성)은 purchase({id, consumable:true}) → 지급·저장 → finish({id, token}) 순서다(안드 = consume · iOS = Transaction.finish).
 *   표시 없이 사면 안드는 비소모성으로 ack 해 두 번째 구매가 ITEM_ALREADY_OWNED → 옛 거래로 공짜 지급이 됐다. 못 끝낸 거래는 켤 때 unfinished 로 받는다.
 * ★ 단추를 누르면 결과 사건이 꼭 하나 나간다 — 못 팔면 iap_fail{why:no_store|no_price|busy} · 팔면 iap_start 뒤 iap_purchase|iap_cancel|iap_pending|iap_fail.
 *   스위치 = SHOP.IAP_ANDROID_LIVE·IAP_IOS_LIVE(core/tools/store/iap-matrix.mjs 가 읽는다).
 * 시험 이음새: window.DGL_STORE_TEST 가 있으면 그것을 스토어로 쓴다(qa/shell-shots.mjs — 가격을 돌려주는 가짜 스토어). */
const Shop = (() => {
  const LEDGER = "https://dgl-iap-validator.iap-validator.workers.dev/ledger";
  const ALL = () => [SHOP.premium, SHOP.starter, SHOP.anchor, ...SHOP.gems.map((g) => g.id)];
  const price = {};          // productId → 현지 가격 글자
  const subs = new Set();
  let plugin;
  let busy = false;
  const isGem = (id) => SHOP.gems.some((g) => g.id === id);
  /** 소모성을 끝낼 수 있는 플러그인인가 — finish·unfinished 가 없는 옛 빌드면 젬을 안 판다 */
  const canConsume = (sp) => !!(sp && sp.finish && sp.unfinished);

  const track = (n, p) => { try { window.DGL && window.DGL.track(n, p || {}); } catch (e) { /* 계측 실패가 결제를 막지 않게 */ } };
  const native = () => { try { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); } catch (e) { return false; } };
  function store() {
    if (window.DGL_STORE_TEST) return window.DGL_STORE_TEST;
    if (plugin !== undefined) return plugin;
    const os = native() && Capacitor.getPlatform ? Capacitor.getPlatform() : "";
    const on = os === "android" ? SHOP.IAP_ANDROID_LIVE !== false : os === "ios" ? SHOP.IAP_IOS_LIVE !== false : false;
    const sp = on && Capacitor.Plugins ? Capacitor.Plugins.DglStore : null;
    plugin = sp && sp.product && sp.purchase && sp.latest && sp.sync ? sp : null;
    return plugin;
  }
  const emit = () => subs.forEach((fn) => { try { fn(); } catch (e) { /* 화면 쪽 실패 */ } });
  /** «오늘» = 이 폰의 날짜(daily.js 와 같은 자) — 세계 표준시로 재면 한국은 아침 9시, 브라질은 밤 9시에 하루가 끝난다 */
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  /* ── 권리 ── */
  const premium = () => !!(state.owned.premium || state.owned.anchor);
  const pack = (id) => PACKS.find((p) => p.id === id);
  const packOf = (clip) => PACKS.find((p) => p.clips.includes(clip.id)) || PACKS[0];
  /** 이 팩을 지금 쓸 수 있나 — 기본 · 프리미엄 · 영구로 열었다 · 오늘 광고로 열었다 */
  function open(p) {
    if (!p || p.free || premium()) return true;
    return state.packs.includes(p.id) || state.packDay[p.id] === today();
  }
  /** 잠긴 팩의 무료 체험 1편 */
  const trial = (p) => (p && !p.free ? p.trial || p.clips[0] : null);
  /** 이 클립을 지금 할 수 있나 — 팩이 열렸거나 체험 편 · 오늘 무료로 열린 장면(guest.js) */
  const clipOpen = (c) => { const p = packOf(c); return open(p) || trial(p) === c.id || Guest.open() === c; };
  /** 오늘만 열린 팩인가(«오늘» 딱지) */
  const dayOnly = (p) => !p.free && !premium() && !state.packs.includes(p.id) && state.packDay[p.id] === today();

  /* ── 젬 ── */
  function earn(n, src) {
    state.gems += n;
    saveState();
    track("gem_earn", { src, n });
    emit();
  }
  function spend(n, item) {
    if (state.gems < n) return false;
    state.gems -= n;
    saveState();
    track("gem_spend", { item, n });
    emit();
    return true;
  }
  /** 이정표 젬 한 번 — 처음 켬·첫 시사 */
  function milestone(key, n) {
    if (state.got[key]) return false;
    state.got[key] = 1;
    earn(n, key);
    return true;
  }

  // 잔액과 영구 권리를 한 번에 저장한다. 광고로 오늘만 연 팩도 살 수 있다.
  function buyPack(id) {
    const p = pack(id);
    if (!p || p.free || premium() || state.packs.includes(id)) return false;
    if (!Number.isSafeInteger(p.gems) || p.gems <= 0 || !(state.gems >= p.gems)) return false;
    state.gems -= p.gems;
    state.packs.push(id);
    state.lastPack = id;
    saveState();
    track("gem_spend", { item: "pack_" + id, n: p.gems });
    track("pack_unlock", { pack: id, how: "gems" });
    emit();
    return true;
  }
  function dayPack(id) {
    state.packDay[id] = today();
    saveState();
    track("pack_unlock", { pack: id, how: "ad_day" });
    emit();
  }

  /* ── 상품 지급 ── */
  function grant(id, tx) {
    if (id === SHOP.premium) state.owned.premium = 1;
    else if (id === SHOP.starter) {
      if (state.owned.starter) return;
      state.owned.starter = 1;
      state.gems += SHOP.starterGems;
    } else if (id === SHOP.anchor) {
      if (state.owned.anchor) return;
      state.owned.anchor = 1;
      state.gems += SHOP.anchorGems;
    } else {
      const g = SHOP.gems.find((x) => x.id === id);
      if (!g) return;
      /* 같은 거래를 두 번 주지 않는다 — finish 가 실패해 다음 부팅 unfinished 로 다시 와도 한 번만 */
      const key = tx && (tx.originalId || tx.id);
      state.gemTx = state.gemTx || [];
      if (key && state.gemTx.includes(key)) return;
      if (key) state.gemTx = [...state.gemTx, key].slice(-30);
      const twice = !state.gemFirst[id];
      state.gemFirst[id] = 1;
      state.gems += twice ? g.n * 2 : g.n;
    }
    saveState();
    if (tx && tx.jws) fetch(LEDGER, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ event: "purchase", jws: tx.jws }) }).catch(() => {});
    emit();
  }

  /** 소모성 거래 마무리 — 지급·저장 뒤에만(안드 = purchaseToken 으로 consume · iOS = 거래 id) */
  function finishTx(sp, tx) {
    if (!canConsume(sp) || !tx) return;
    sp.finish({ id: tx.id, token: tx.originalId, productId: tx.productId }).catch((e) => track("iap_fail", { product: tx.productId, why: "finish", reason: why(e) }));
  }
  const why = (e) => String((e && (e.message || e.code)) || e || "").slice(0, 90);

  /** 앱을 켤 때 한 번 — 가격·권리를 받고 앱 밖 거래(승인 대기 끝남·다른 기기·환불)를 듣는다 */
  async function init() {
    if (!state.got.first) milestone("first", SHOP.earn.first);
    const sp = store();
    if (!sp) return;
    try {
      sp.addListener && sp.addListener("transaction", (tx) => {
        if (!tx || !ALL().includes(tx.productId)) return;
        if (tx.revokedAt) { revoke(tx.productId); return; }
        grant(tx.productId, tx);
        if (isGem(tx.productId)) finishTx(sp, tx);
      });
    } catch (e) { /* 켤 때 latest 가 따라잡는다 */ }
    await readRights();
    /* 못 끝낸 젬 거래(지급 전에 앱이 죽음·승인 대기 끝남) — 주고 끝낸다 · 안드는 이 호출로 젬 id 를 소모성으로 기억한다 */
    if (canConsume(sp)) {
      try {
        const r = await sp.unfinished({ ids: SHOP.gems.map((g) => g.id) });
        for (const tx of (r && r.txs) || []) { grant(tx.productId, tx); finishTx(sp, tx); }
      } catch (e) { /* 다음 부팅에 다시 */ }
    }
    const miss = await readPrices(sp);
    /* 가격을 하나도 못 받으면 상품 칸이 통째로 안 선다 — 조용히 넘기지 않고 남긴다 */
    if (miss.length) track("iap_fail", { why: "no_price", step: "product", n: miss.length, of: ALL().length, reason: miss.join(",").slice(0, 90) });
    /* 켤 때 스토어가 덜 깨어 있었으면 상점이 하루 내내 비었다 — 20초·90초 뒤 못 받은 것만 다시 묻는다(상점을 열 때도 묻는다) */
    if (miss.length) for (const ms of [20e3, 90e3]) setTimeout(() => { refresh(); }, ms);
  }
  let reading = null;
  /** 못 받은 가격만 다시 — 새로 받은 게 있으면 true */
  function refresh() {
    const sp = store();
    if (!sp || !ALL().some((id) => !price[id] && (!isGem(id) || canConsume(sp)))) return Promise.resolve(false);
    if (!reading) {
      const had = Object.keys(price).length;
      reading = readPrices(sp).then(() => Object.keys(price).length > had).finally(() => { reading = null; });
    }
    return reading;
  }
  async function readPrices(sp) {
    const miss = [], had = Object.keys(price).length;
    for (const id of ALL()) {
      if (price[id] || (isGem(id) && !canConsume(sp))) continue;   // 끝낼 수 없는 소모성은 팔지 않는다
      try {
        const p = await sp.product({ id });
        if (p && p.displayPrice) price[id] = p.displayPrice;   // @shop-price — 스토어 현지 가격 글자만 찍는다
        else miss.push(id.split(".").pop());
      } catch (e) { miss.push(id.split(".").pop() + ":" + why(e).slice(0, 30)); }
    }
    if (Object.keys(price).length > had) emit();
    return miss;
  }
  function revoke(id) {
    const key = id === SHOP.premium ? "premium" : id === SHOP.anchor ? "anchor" : id === SHOP.starter ? "starter" : null;
    if (key && state.owned[key]) { delete state.owned[key]; saveState(); emit(); }
  }
  /** 비소모 권리 다시 읽기 — 있으면 지급(이미 있으면 그대로) · 환불이면 거둔다 */
  async function readRights() {
    const sp = store();
    if (!sp) return;
    for (const id of [SHOP.premium, SHOP.starter, SHOP.anchor]) {
      try {
        const r = await sp.latest({ id });
        const tx = r && r.tx;
        if (tx) tx.revokedAt ? revoke(id) : grant(id);
      } catch (e) { /* 못 읽으면 이 기기 장부 그대로 */ }
    }
  }

  /** 구매 한 번 → 'purchased' | 'cancelled' | 'pending' | 'failed' | 'unavailable' — 결과 사건은 꼭 하나 */
  async function buy(id, place) {
    const sp = store();
    const no = !sp ? "no_store" : !price[id] ? "no_price" : busy ? "busy" : null;
    if (no) { track("iap_fail", { product: id, place, why: no }); return no === "busy" ? "failed" : "unavailable"; }
    busy = true;
    track("iap_start", { product: id, place });
    let reason = "";
    try {
      const r = await sp.purchase(isGem(id) ? { id, consumable: true } : { id });
      if (r && r.status === "purchased") {
        grant(id, r.tx);
        if (isGem(id)) finishTx(sp, r.tx);
        track("iap_purchase", { product: id, place });
        return "purchased";
      }
      if (r && r.status === "cancelled") { track("iap_cancel", { product: id, place }); return "cancelled"; }
      if (r && r.status === "pending") { track("iap_pending", { product: id, place }); return "pending"; }
      reason = "status:" + (r && r.status);
    } catch (e) { reason = why(e); }
    finally { busy = false; }
    track("iap_fail", { product: id, place, why: "purchase", reason });
    return "failed";
  }

  /** 구매 복원 → 'restored' | 'none' | 'failed' */
  async function restore() {
    const sp = store();
    if (!sp) { track("iap_fail", { why: "restore_no_store" }); return "failed"; }
    try { await sp.sync(); } catch (e) { track("iap_fail", { why: "restore", reason: why(e) }); return "failed"; }
    const before = JSON.stringify(state.owned);
    await readRights();
    const got = JSON.stringify(state.owned) !== before || premium();
    track("iap_restore", { result: got ? "restored" : "none" });
    return got ? "restored" : "none";
  }

  return {
    allPacks: () => premium() || PACKS.every(p => p.free || state.packs.includes(p.id)),
    init, refresh, today, buy, restore, earn, spend, milestone, buyPack, dayPack,
    premium, open, dayOnly, pack, packOf, trial, clipOpen,
    /** 스토어가 가격을 줬나(=판다) · 현지 가격 글자 */
    forSale: (id) => !!(store() && price[id]),
    price: (id) => price[id] || "",
    owned: (k) => !!state.owned[k],
    gems: () => state.gems,
    /** 다시 녹음 기본 횟수 — 스타터 = +1 영구 */
    retries: () => CONFIG.retries + (state.owned.starter ? 1 : 0),
    on: (fn) => { subs.add(fn); return () => subs.delete(fn); },
    track,
  };
})();
let PACKS = [];
