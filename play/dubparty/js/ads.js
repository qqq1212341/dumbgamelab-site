"use strict";
/* 더빙 파티 — 광고 자리. 게임은 ADS.* 만 부른다 — SDK 는 모른다(Brainrotheist public/js/ads.js 와 같은 모양).
 * 웹 포털 빌드 = core/tools/web/shim/portal-shim.js 가 window.__DGL_PORTAL.ads(showRewarded·showInterstitial·isRewardedReady)를 심는다.
 * 스토어 앱 = app/scripts/bridge 가 같은 모양의 window.DGL_ADS(AdMob · @capacitor-community/admob)를 심는다.
 * 사이트·로컬엔 둘 다 없다 → 보상형 단추가 숨고 전면은 건너뛴다.
 * 보상형(SOT §7 «시간·기회»를 파는 자리): pack_day(잠긴 팩 오늘 하루) · retry3(다시 녹음 +3) · clean_save(워터마크 없는 저장) · gems(젬 +20, 하루 5번).
 * 전면: 판 끝을 떠날 때 매 판(SHOP.interstitialEvery) — 커튼콜 «다음 클립»·애드리브 «다음 장면»·이어 더빙 결과. 첫 판·녹음·시사 중엔 부르지 않는다.
 *   전면이 뜬 뒤 다음 화면에 «광고 없애기» 칩이 잠깐 선다(screens-offer.js).
 * 프리미엄(Shop.premium) = 전면 없음 · 보상형 자리는 광고 없이 바로 보상. */
const ADS = (() => {
  const portal = () => (window.__DGL_PORTAL && window.__DGL_PORTAL.ads) || window.DGL_ADS || admob();

  /* 앱 번들(번들러 없는 웹뷰) — Capacitor.Plugins.AdMob 을 같은 모양(showRewarded·showInterstitial)으로 감싼다.
   * 단위 ID = SHOP.admob[플랫폼] · 비어 있으면(콘솔 발급 전) 광고 0 — 테스트 ID 로 내보내지 않는다. 비맞춤(npa) · 보상은 «보상 받음» 이벤트가 와야 준다. */
  let native;
  /* 램 2GB 이하 폰은 광고를 미리 받지 않는다 — 광고 웹뷰 둘이 홈·녹음실 동안 게임과 같은 램에 앉는다(t-261225-09g7 · 램 1.8GB lowram,
   * 켠 지 21초 녹음 시작 직후 메모리 부족 종료). 마이크를 놓은 커튼콜에서만 받고, 보상형 단추는 누를 때 받는다. */
  const held = () => SMALL_RAM && UI.root().dataset.screen !== "curtain";
  const rounds = () => state.plays + (state.relays || 0);   // 첫 판 = 커튼콜이든 이어 더빙이든 처음 끝낸 것
  const interDue = () => rounds() > 1 && (state.sinceInter || 0) + 1 >= SHOP.interstitialEvery;
  /* ★ 미리 불러 둔다(2026-12-13 · 엔진 capacitorAds.ts 와 같은 방식). 예전엔 누를 때 prepare→show 를 그 자리에서 해서
   *   GA 12-10~12-13 안드로이드 보상형 78번 중 35번 실패 · 전면 174번 중 약 40번만 떴다. 이제 켜자마자 둘 다 받아 두고,
   *   실패하면 10·20·40·60초 사다리로 다시 받고, 보여 준 뒤 바로 다음 것을 받는다. 보상형은 55분 지나면 갈아 둔다. */
  const retryMs = (n) => (n <= 1 ? 10e3 : n === 2 ? 20e3 : n === 3 ? 40e3 : 60e3);
  const MAX_AGE = 55 * 60e3, LOAD_WAIT = 12e3, INTER_WAIT = 2500;
  function admob() {
    if (native !== undefined) return native;
    native = null;
    try {
      const C = window.Capacitor;
      const sdk = C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.AdMob;
      const units = sdk && SHOP.admob && SHOP.admob[C.getPlatform()];
      if (!units || !units.rewarded) return null;
      const t = (n, p) => { try { Shop.track(n, p); } catch (e) { /* 계측 실패는 광고와 무관 */ } };
      const code = (e) => String((e && (e.code != null ? e.code : e.message)) || "unknown").slice(0, 40);
      /* 광고 엔진을 못 받는 통신망 — 광고 차단 DNS·이란처럼 광고 도메인이 막힌 곳(PostHog 12-19~25: 이란 27/56 · 브라질 47/270 · 미국 1/163).
       * 75초 넘게 켠 접속에서 난 104번 중 91번은 끝까지 안 풀렸다(인터넷이 없어도 같은 오류다) → 세 번 뒤엔 5분마다만 다시 받고(앱에 돌아오면 바로 한 번), 전면을 기다리게 하지 않는다 */
      const BLOCKED = /JavascriptEngine/i, BLOCKED_MS = 5 * 60e3;
      const again = (n, dead) => (dead && n >= 3 ? BLOCKED_MS : retryMs(n));
      const failed = (format, tries, c) => { if (tries <= 3) t("ad_load_fail", { format, tries, code: c }); if (BLOCKED.test(c) && tries >= 2) probe(); };
      /* 막힌 게 광고 도메인뿐인가 — 켤 때마다 한 번. ads_blocked = 우리 사이트는 열리는데 광고 서버만 안 열림 */
      let probed = false;
      function probe() {
        if (probed) return;
        probed = true;
        const reach = (u) => Promise.race([fetch(u, { mode: "no-cors", cache: "no-store" }).then(() => true, () => false), new Promise((ok) => setTimeout(() => ok(false), 8000))]);
        Promise.all([reach("https://googleads.g.doubleclick.net/favicon.ico"), reach("https://dumbgamelab.com/robots.txt")])
          .then(([ads, web]) => t("ad_blocked", { net: ads ? "ads_open" : web ? "ads_blocked" : "offline" })).catch(() => {});
      }
      let init = null, initTries = 0;
      const ready = () => (init = init || sdk.initialize().then(() => true, (e) => {
        init = null; initTries++; t("ad_load_fail", { format: "init", tries: initTries, code: code(e) });
        if (initTries < 5) setTimeout(() => { warm(); }, retryMs(initTries));
        return false;
      }));
      /* 보상형 */
      let rLoading = null, rAt = 0, rFails = 0, rTimer = null, rDead = false;
      const rFresh = () => rAt > 0 && Date.now() - rAt < MAX_AGE;
      function loadRewarded() {
        if (rLoading) return rLoading;
        if (rTimer) { clearTimeout(rTimer); rTimer = null; }
        const run = Promise.resolve().then(() => sdk.prepareRewardVideoAd({ adId: units.rewarded, npa: true })).then(() => {
          rAt = Date.now(); rFails = 0; rDead = false;
          rTimer = setTimeout(() => { rTimer = null; rAt = 0; ensureRewarded(); }, MAX_AGE + 1e3);
        }, (e) => {
          rAt = 0; rFails++; rDead = BLOCKED.test(code(e)); failed("rewarded", rFails, code(e));
          rTimer = setTimeout(() => { rTimer = null; ensureRewarded(); }, again(rFails, rDead));
          throw e;
        }).finally(() => { if (rLoading === run) rLoading = null; });
        rLoading = run;
        run.catch(() => {});
        return run;
      }
      function ensureRewarded() { if (!held() && !rFresh() && !rLoading) ready().then((ok) => { if (ok) loadRewarded(); }); }
      /* 전면 */
      let iReady = false, iLoading = null, iFails = 0, iDead = false, iTimer = null;
      function preloadInter() {
        if (!units.interstitial || iReady) return Promise.resolve();
        if (iLoading) return iLoading;
        if (iTimer) { clearTimeout(iTimer); iTimer = null; }   // 예약이 겹쳐 쌓이지 않게
        iLoading = ready().then((ok) => {
          if (!ok) return;
          return Promise.resolve(sdk.prepareInterstitial({ adId: units.interstitial, npa: true })).then(() => { iReady = true; iFails = 0; iDead = false; }, (e) => {
            iFails++; iDead = iFails >= 2 && BLOCKED.test(code(e));   /* 첫 번만 느린 폰도 있다(업무폰 LTE 실측) */ failed("interstitial", iFails, code(e));
            iTimer = setTimeout(ensureInter, again(iFails, iDead));
          });
        }).finally(() => { iLoading = null; });
        return iLoading;
      }
      function ensureInter() { if (!held() && (!SMALL_RAM || interDue())) preloadInter(); }
      function warm() { ensureRewarded(); ensureInter(); }
      document.addEventListener("visibilitychange", () => { if (!document.hidden) warm(); });
      native = {
        isRewardedReady: () => rFresh() || rFails === 0,
        warm,
        async showRewarded() {
          native.why = "load";
          const ok = await Promise.race([ready().then((on) => on && (rFresh() || loadRewarded().then(() => true, () => false))), new Promise((r) => setTimeout(() => r(false), LOAD_WAIT))]);
          if (!ok) return false;
          rAt = 0;
          native.why = "closed";
          /* 플러그인 show 약속은 «보상이 났을 때만» 풀린다(엔진 rewardedShow.ts 머리말) — 닫힘·표시 실패 이벤트로도 끝낸다.
           * 닫힘이 보상보다 먼저 올 수 있어 1초 더 기다린다 */
          let got = false;
          const hs = [];
          try {
            await new Promise((resolve) => {
              const win = () => { got = true; resolve(); };
              const on = (ev, f) => { try { hs.push(sdk.addListener(ev, f)); } catch (e) { /* 귀 없이도 약속으로 풀린다 */ } };
              on("onRewardedVideoAdReward", win);
              on("onRewardedVideoAdDismissed", () => setTimeout(resolve, 1000));
              const miss = () => { native.why = "load"; resolve(); };
              on("onRewardedVideoAdFailedToShow", miss);
              Promise.resolve().then(() => sdk.showRewardVideoAd()).then(win, miss);
            });
          } catch (e) { /* 실패 = 보상 없음 */ }
          hs.forEach((h) => Promise.resolve(h).then((x) => x && x.remove && x.remove()).catch(() => {}));
          if (!SMALL_RAM) ensureRewarded();   // 작은 폰은 다음 커튼콜에서
          return got;
        },
        async showInterstitial() {
          if (!units.interstitial) return false;
          try {
            /* 아직 못 받았으면 잠깐만 기다린다 — 시한이 없어 «다음 클립»이 받을 때까지 멈춰 있었다. 늦게 온 것은 다음 커튼콜이 쓴다 */
            if (!iReady && iDead) return false;   // 막힌 통신망 — 안 올 광고를 2.5초 기다리게 하지 않는다(다시 받기는 예약이 한다)
            if (!iReady) await Promise.race([preloadInter(), new Promise((r) => setTimeout(r, INTER_WAIT))]);
            if (!iReady) return false;
            iReady = false;
            await sdk.showInterstitial();
            return true;
          } catch (e) { iReady = false; return false; } finally { if (!iDead && !SMALL_RAM) { preloadInter(); ensureRewarded(); } }
        },
      };
      setTimeout(warm, 1500);   // 첫 화면이 뜬 뒤 받기 시작
    } catch (e) { native = null; }
    return native;
  }
  const track = (n, p) => Shop.track(n, p);
  let busy = false;

  /** 보상형 단추를 그릴까 — 프리미엄이면 늘(광고 없이 바로) · 아니면 광고가 있을 때만 */
  function ready() {
    if (Shop.premium()) return true;
    const a = portal();
    return !!a && (a.isRewardedReady ? a.isRewardedReady() : true);
  }

  async function rewarded(place) {
    if (Shop.premium()) { track("ad_rewarded_skip", { place, why: "premium" }); return true; }
    const a = portal();
    if (!a || busy) return false;
    busy = true;
    track("ad_rewarded_request", { place });
    if (window.DGL_PAUSE) DGL_PAUSE.set("ad", true);
    const hide = waiting();
    const ok = !!(await a.showRewarded(place).catch(() => false));
    hide();
    if (window.DGL_PAUSE) DGL_PAUSE.set("ad", false);
    busy = false;
    track(ok ? "ad_rewarded_done" : "ad_rewarded_fail", { place, ...(ok ? {} : { why: a.why || "" }) });
    if (!ok) say(a.why === "closed" ? __t('광고를 끝까지 보면 받을 수 있어요') : __t('지금은 광고가 없어요. 잠시 뒤 다시 눌러 주세요'));
    return ok;
  }

  /* 광고가 안 떠도 말없이 끝나지 않는다 — 네 자리(다시 녹음·팩·저장·젬)가 모두 여기를 거친다 */
  const say = (text) => { if (typeof UI !== "undefined") UI.toast(text, 2600); };
  /** 0.4초 안에 안 뜨면 «광고 여는 중»을 세워 둔다 → 걷는 함수 */
  function waiting() {
    let drop = null;
    const timer = setTimeout(() => { if (typeof UI !== "undefined") drop = UI.toast(__t('광고 여는 중'), 0); }, 400);
    return () => { clearTimeout(timer); if (drop) drop(); };
  }

  /** 판 끝 → 다음 화면. 첫 판이 아니고 차례가 됐을 때 한 번 · back = «광고 없애기» 상점에서 돌아올 화면 */
  async function afterCurtain(place = "curtain", back = null) {
    state.sinceInter = (state.sinceInter || 0) + 1;
    saveState();
    const a = portal();
    if (Shop.premium() || !a || busy || rounds() <= 1 || state.sinceInter < SHOP.interstitialEvery) return false;
    const due = state.sinceInter;
    state.sinceInter = 0;
    saveState();
    busy = true;
    track("ad_interstitial_request", { place });
    if (window.DGL_PAUSE) DGL_PAUSE.set("ad", true);
    const shown = !!(await a.showInterstitial(place).catch(() => false));
    if (window.DGL_PAUSE) DGL_PAUSE.set("ad", false);
    busy = false;
    if (!shown) { state.sinceInter = due; saveState(); if (window.XP) XP.house(); }   // 못 띄웠으면 다음 커튼콜에서 다시 · 빈 자리엔 우리 다른 게임 한 장
    if (shown && typeof Screens !== "undefined" && Screens.afterAdChip) Screens.afterAdChip(back);
    return shown;
  }

  /** 젬 +20 — 하루 5번 */
  function gemsLeft() {
    const d = Shop.today();
    if (state.adDay.date !== d) state.adDay = { date: d, n: 0 };
    return Math.max(0, SHOP.earn.adPerDay - state.adDay.n);
  }
  async function gems() {
    if (gemsLeft() <= 0) return false;
    if (!(await rewarded("gems"))) return false;
    state.adDay.n++;
    Shop.earn(SHOP.earn.ad, "ad");
    return true;
  }

  /** 커튼콜이 떴다 — 작은 폰은 여기서 받는다 */
  function onCurtain() { const a = SMALL_RAM && !Shop.premium() && portal(); if (a && a.warm) a.warm(); }

  portal();   // 켜자마자 SDK 를 깨워 광고를 받아 둔다(앱 번들만 · 사이트엔 없다)
  return { ready, rewarded, afterCurtain, onCurtain, gems, gemsLeft };
})();
