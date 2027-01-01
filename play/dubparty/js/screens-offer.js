"use strict";
/* 더빙 파티 — 젬 쓸 곳·막힌 순간 칩(core/docs/shop-canon.md «노출 자리» 2 · game-economy.md gem_view).
 * ① 커튼콜 한 칸 = 아직 안 연 장면 묶음 하나(그림 + 단추). 젬이 되면 «젬으로 열기», 모자랄 때만 같은 자리에 «광고 보고 오늘 열기»와 스타터.
 *    까닭: 신규 98%가 200젬(묶음 하나 값)을 넘게 들고 있는데 묶음을 산 사람은 28명이었다(PostHog 12-19~25) — 상점에 가야만 보였다.
 *    스타터 띠가 서던 자리를 갈아 끼운 것이다 — 칸을 더하지 않는다. 결과 화면의 큰 단추는 그대로 하나.
 * ② 칩 = 젬이 모자란 순간(상점) · 전면 광고 직후(광고 없애기). 다른 곳을 만지면 바로 사라진다. */
Object.assign(Screens, {
  /** 권할 묶음 — 방금 체험 편을 찍은 묶음이 먼저, 아니면 판마다 번갈아 */
  offerPack() {
    const shut = PACKS.filter((p) => !Shop.open(p));
    return shut.find((p) => P && P.clip && p.clips.includes(P.clip.id)) || shut[state.plays % shut.length] || null;
  },

  curtainOffer() {
    /* 첫 결과엔 돈 내는 줄을 안 세운다 — 누를 것이 여덟이라 «대답하기»가 묻혔다. 둘째 결과부터는 그대로 */
    if (state.plays === 1 && P.mode === "solo" && P.auto && !P.dub) return "";
    const opened = P.offered && Shop.pack(P.offered), p = opened || Screens.offerPack();
    if (!p) return Screens.starterEntry("curtain");
    const scenes = p.clips.map((id) => CLIPS.find((c) => c.id === id)).filter(Boolean).slice(0, 3)
      .map((c) => `<img src="${IMG(c.cuts[0].img)}" alt="">`).join("");
    const art = (tag, more = "") => `<${tag} class="po-art" ${more}>${scenes}</${tag}>`;
    if (opened) return `<div class="pack-offer opened">${art("span")}<span class="po-txt"><b>${Shop.dayOnly(p) ? __t('{0} · 오늘 열림', UI.esc(p.name)) : __t('{0} · 소장', UI.esc(p.name))}</b></span>${UI.icon("stamp", "po-stamp")}</div>`;
    const can = state.gems >= p.gems;
    const btns = [];
    if (can) btns.push(`<button class="btn btn-blue btn-sm" data-act="offerGems">${UI.icon("gem")}<span>${p.gems}</span><span>${__t('열기')}</span></button>`);
    else {
      if (ADS.ready()) btns.push(`<button class="btn btn-blue btn-sm" data-act="offerAd">${UI.icon("ad")}<span>${__t('오늘 열기')}</span></button>`);
      if (Shop.forSale(SHOP.starter) && !Shop.owned("starter")) {
        Shop.track("iap_view", { product: SHOP.starter, place: "curtain" });
        btns.push(`<button class="btn btn-ghost btn-sm" data-act="starter" aria-label="${__t('스타터')}"><img class="ic" src="${IMG("offer-starter")}" alt=""><span>${UI.esc(Shop.price(SHOP.starter))}</span></button>`);
      } else if (SHOP.gems.some((g) => Shop.forSale(g.id))) btns.push(`<button class="btn btn-ghost btn-sm" data-act="offerShop">${UI.icon("gem")}<span>${p.gems}</span></button>`);
    }
    if (!btns.length) return "";
    Shop.gemView("curtain", "pack_" + p.id, p.gems);
    return `<div class="pack-offer" data-pack="${p.id}">${art("button", `data-act="offerLook" aria-label="${UI.esc(p.name)}"`)}<span class="po-txt"><b>${UI.esc(p.name)}</b><span class="po-btns">${btns.join("")}</span></span></div>`;
  },

  offerActs() {
    const id = () => UI.root().querySelector(".pack-offer").dataset.pack;
    let busy = false;
    /* 연 순간 — 같은 칸이 «소장»으로 바뀌고 다음 장면이 그 묶음 첫 편이 된다 */
    const opened = (pid) => {
      const p = Shop.pack(pid), next = p.clips.map((c) => CLIPS.find((x) => x.id === c)).find((c) => c && c !== P.clip && !state.filmed[c.id] && !state.tops[c.id]);
      P.offered = pid;
      Game._want = next ? next.id : "";
      state.lastPack = pid; saveState();
      if (typeof Sound !== "undefined") Sound.sfx("curtain");
      Screens.curtain();
    };
    return {
      offerLook: () => Screens.pack(id(), () => Screens.curtain()),
      offerShop: () => Screens.shop(() => Screens.curtain(), "chip"),
      offerGems: () => { const pid = id(); if (!busy && Shop.buyPack(pid, "curtain")) { busy = true; opened(pid); } },
      offerAd: async () => {
        if (busy) return;
        busy = true;
        const pid = id(), here = UI.token(), ok = await ADS.rewarded("pack_day");
        busy = false;
        if (ok) Shop.dayPack(pid, "curtain");
        if (UI.token() !== here) return;
        if (ok) opened(pid); else if (!ADS.ready()) Screens.curtain();   // 광고가 없다 — 단추를 걷는다
      },
    };
  },

  /** 화면 위 칩 하나 — 다른 곳을 만지거나 ms 가 지나면 사라진다 */
  chip(html, label, ms, go) {
    document.querySelectorAll(".toast-chip").forEach((x) => x.remove());
    const el = document.createElement("button"), doc = document;
    el.className = "toast-chip";
    el.setAttribute("aria-label", label);
    el.innerHTML = html;
    const off = () => { clearTimeout(timer); el.remove(); doc.removeEventListener("pointerdown", out, true); };
    const out = (e) => { if (!el.contains(e.target)) off(); };
    const timer = setTimeout(off, ms);
    doc.addEventListener("pointerdown", out, true);
    el.addEventListener("click", () => { off(); go(); });
    doc.getElementById("toasts").append(el);
  },

  /** 칩으로 상점에 갔다가 돌아올 화면 */
  here() {
    const s = UI.root().dataset.screen, at = Screens._boothAt;
    if (s === "booth" && at) return () => Screens.booth(...at);
    if (s === "save") return () => Screens.save();
    if (s === "clips") return () => Screens.clips();
    return () => Game.home();
  },

  /** 젬이 모자란 순간 — 상점 칩 */
  gemChip(item, n) {
    const s = UI.root().dataset.screen;
    if (s === "shop" || !(SHOP.gems.some((g) => Shop.forSale(g.id)) || (ADS.ready() && ADS.gemsLeft()))) return;
    Shop.track("iap_view", { product: "gems", place: "chip", item, ...(n ? { n } : {}) });
    const back = Screens.here();
    Screens.chip(`${UI.icon("gem")}<span>${__t('상점')}</span>`, __t('상점'), 5000, () => Screens.shop(back, "chip"));
  },

  /** 전면 광고 직후 — 다음 화면이 뜨면 «광고 없애기» 칩 */
  afterAdChip(back) {
    if (Shop.premium() || !Shop.forSale(SHOP.premium)) return;
    const from = UI.token(), t0 = Date.now();
    const wait = setInterval(() => {
      if (UI.token() === from) { if (Date.now() - t0 > 8000) clearInterval(wait); return; }
      clearInterval(wait);
      Shop.track("iap_view", { product: SHOP.premium, place: "after_ad" });
      const to = back || Screens.here();
      Screens.chip(`${UI.icon("ad")}<span>${__t('광고 없애기')}</span><b>${UI.esc(Shop.price(SHOP.premium))}</b>`, __t('광고 없애기'), 6000, () => Screens.shop(to, "after_ad"));
    }, 120);
  },
});

/* 녹음실은 «몇 번째 사람·몇 번째 대사»로 열린다 — 칩으로 상점에 다녀온 뒤 같은 대사로 돌아오게 적어 둔다 */
{
  const booth = Screens.booth;
  Screens.booth = (i, k) => { Screens._boothAt = [i, k]; return booth.call(Screens, i, k); };
}
