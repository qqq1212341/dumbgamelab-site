"use strict";
/* 더빙 파티 — 광고 자리. 게임은 ADS.* 만 부른다 — SDK 는 모른다(Brainrotheist public/js/ads.js 와 같은 모양).
 * 웹 포털 빌드 = core/tools/web/shim/portal-shim.js 가 window.__DGL_PORTAL.ads(showRewarded·showInterstitial·isRewardedReady)를 심는다.
 * 스토어 앱 = app/scripts/bridge 가 같은 모양의 window.DGL_ADS(AdMob · @capacitor-community/admob)를 심는다.
 * 사이트·로컬엔 둘 다 없다 → 보상형 단추가 숨고 전면은 건너뛴다.
 * 보상형(SOT §7 «시간·기회»를 파는 자리): pack_day(잠긴 팩 오늘 하루) · retry3(다시 녹음 +3) · clean_save(워터마크 없는 저장) · gems(젬 +20, 하루 5번).
 * 전면: 커튼콜 닫고 로비로 돌아올 때만, 2판에 한 번 — 첫 판·녹음·시사 중엔 부르지 않는다(부르는 곳이 커튼콜 «다음 클립» 하나).
 * 프리미엄(Shop.premium) = 전면 없음 · 보상형 자리는 광고 없이 바로 보상. */
const ADS = (() => {
  const portal = () => (window.__DGL_PORTAL && window.__DGL_PORTAL.ads) || window.DGL_ADS || admob();

  /* 앱 번들(번들러 없는 웹뷰) — Capacitor.Plugins.AdMob 을 같은 모양(showRewarded·showInterstitial)으로 감싼다.
   * 단위 ID = SHOP.admob[플랫폼] · 비어 있으면(콘솔 발급 전) 광고 0 — 테스트 ID 로 내보내지 않는다. 비맞춤(npa) · 보상은 «보상 받음» 이벤트가 와야 준다. */
  let native;
  /* ★ 미리 불러 둔다(2026-12-13 · 엔진 capacitorAds.ts 와 같은 방식). 예전엔 누를 때 prepare→show 를 그 자리에서 해서
   *   GA 12-10~12-13 안드로이드 보상형 78번 중 35번 실패 · 전면 174번 중 약 40번만 떴다. 이제 켜자마자 둘 다 받아 두고,
   *   실패하면 10·20·40·60초 사다리로 다시 받고, 보여 준 뒤 바로 다음 것을 받는다. 보상형은 55분 지나면 갈아 둔다. */
  const retryMs = (n) => (n <= 1 ? 10e3 : n === 2 ? 20e3 : n === 3 ? 40e3 : 60e3);
  const MAX_AGE = 55 * 60e3, LOAD_WAIT = 12e3;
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
      let init = null, initTries = 0;
      const ready = () => (init = init || sdk.initialize().then(() => true, (e) => {
        init = null; initTries++; t("ad_load_fail", { format: "init", tries: initTries, code: code(e) });
        if (initTries < 5) setTimeout(() => { warm(); }, retryMs(initTries));
        return false;
      }));
      /* 보상형 */
      let rLoading = null, rAt = 0, rFails = 0, rTimer = null;
      const rFresh = () => rAt > 0 && Date.now() - rAt < MAX_AGE;
      function loadRewarded() {
        if (rLoading) return rLoading;
        if (rTimer) { clearTimeout(rTimer); rTimer = null; }
        const run = Promise.resolve().then(() => sdk.prepareRewardVideoAd({ adId: units.rewarded, npa: true })).then(() => {
          rAt = Date.now(); rFails = 0;
          rTimer = setTimeout(() => { rTimer = null; rAt = 0; ensureRewarded(); }, MAX_AGE + 1e3);
        }, (e) => {
          rAt = 0; rFails++; t("ad_load_fail", { format: "rewarded", tries: rFails, code: code(e) });
          rTimer = setTimeout(() => { rTimer = null; ensureRewarded(); }, retryMs(rFails));
          throw e;
        }).finally(() => { if (rLoading === run) rLoading = null; });
        rLoading = run;
        run.catch(() => {});
        return run;
      }
      function ensureRewarded() { if (!rFresh() && !rLoading) ready().then((ok) => { if (ok) loadRewarded(); }); }
      /* 전면 */
      let iReady = false, iLoading = false, iFails = 0;
      function preloadInter() {
        if (!units.interstitial || iReady || iLoading) return;
        iLoading = true;
        ready().then((ok) => {
          if (!ok) { iLoading = false; return; }
          return Promise.resolve(sdk.prepareInterstitial({ adId: units.interstitial, npa: true })).then(() => { iReady = true; iFails = 0; }, (e) => {
            iFails++; t("ad_load_fail", { format: "interstitial", tries: iFails, code: code(e) });
            setTimeout(preloadInter, retryMs(iFails));
          }).finally(() => { iLoading = false; });
        });
      }
      function warm() { ensureRewarded(); preloadInter(); }
      document.addEventListener("visibilitychange", () => { if (!document.hidden) warm(); });
      native = {
        isRewardedReady: () => rFresh() || rFails === 0,
        warm,
        async showRewarded() {
          if (!(await ready())) return false;
          if (!rFresh()) {
            const ok = await Promise.race([loadRewarded().then(() => true, () => false), new Promise((r) => setTimeout(() => r(false), LOAD_WAIT))]);
            if (!ok) return false;
          }
          rAt = 0;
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
              on("onRewardedVideoAdFailedToShow", () => resolve());
              Promise.resolve().then(() => sdk.showRewardVideoAd()).then(win, () => resolve());
            });
          } catch (e) { /* 실패 = 보상 없음 */ }
          hs.forEach((h) => Promise.resolve(h).then((x) => x && x.remove && x.remove()).catch(() => {}));
          ensureRewarded();
          return got;
        },
        async showInterstitial() {
          if (!units.interstitial || !(await ready())) return false;
          try {
            if (!iReady) await sdk.prepareInterstitial({ adId: units.interstitial, npa: true });
            iReady = false;
            await sdk.showInterstitial();
            return true;
          } catch (e) { iReady = false; return false; } finally { preloadInter(); ensureRewarded(); }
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
    const ok = !!(await a.showRewarded(place).catch(() => false));
    if (window.DGL_PAUSE) DGL_PAUSE.set("ad", false);
    busy = false;
    track(ok ? "ad_rewarded_done" : "ad_rewarded_fail", { place });
    return ok;
  }

  /** 커튼콜 → 로비. 첫 판이 아니고, 마지막 전면 뒤 2판째일 때 한 번 */
  async function afterCurtain() {
    state.sinceInter = (state.sinceInter || 0) + 1;
    saveState();
    const a = portal();
    if (Shop.premium() || !a || busy || state.plays <= 1 || state.sinceInter < SHOP.interstitialEvery) return false;
    state.sinceInter = 0;
    saveState();
    busy = true;
    track("ad_interstitial_request", { place: "curtain" });
    if (window.DGL_PAUSE) DGL_PAUSE.set("ad", true);
    const shown = !!(await a.showInterstitial("curtain").catch(() => false));
    if (window.DGL_PAUSE) DGL_PAUSE.set("ad", false);
    busy = false;
    return shown;
  }

  /** 젬 +20 — 하루 5번 */
  function gemsLeft() {
    const d = new Date().toISOString().slice(0, 10);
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

  portal();   // 켜자마자 SDK 를 깨워 광고를 받아 둔다(앱 번들만 · 사이트엔 없다)
  return { ready, rewarded, afterCurtain, gems, gemsLeft };
})();
