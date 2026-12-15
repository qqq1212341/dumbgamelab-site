"use strict";
/* 더빙 파티 — 스토어 리뷰 요청(@capacitor-community/in-app-review). 정책 = 타이쿤 엔진 core/review.ts 와 같다:
 * 커튼콜 3번째·10번째부터 · 365일에 3번 · 요청 사이 14일 · 오류 난 세션은 건너뜀 · 보상과 안 묶는다 · 감정 거르기 없음.
 * 원스토어·갤럭시 빌드(__DGL_STORE__)는 Play 리뷰를 부르지 않는다. 웹·로컬은 무동작. */
const REVIEW = (() => {
  const KEY = "dubparty.review.v1", FIRST = 3, BIG = 10, MAX = 3, WINDOW = 365 * 864e5, GAP = 14 * 864e5;
  let sessionError = false;
  addEventListener("error", () => { sessionError = true; });
  addEventListener("unhandledrejection", () => { sessionError = true; });
  const plugin = () => { try { return window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() ? Capacitor.Plugins.InAppReview : null; } catch (e) { return null; } };
  const read = () => { try { const r = JSON.parse(localStorage.getItem(KEY) || "null"); if (r && Array.isArray(r.at)) return r; } catch (e) { /* 새 장부 */ } return { at: [] }; };
  const due = (now) => { const rc = read().at.filter((t) => now - t < WINDOW); return rc.length < MAX && (!rc.length || now - Math.max(...rc) >= GAP); };

  /** 커튼콜이 뜬 뒤(시사를 n 번 봤다) */
  function afterCurtain(n) {
    const ip = plugin();
    if (!ip || sessionError || n < FIRST || ["onestore", "galaxy"].includes(window.__DGL_STORE__ || "")) return;
    if (!due(Date.now())) return;
    const trigger = n >= BIG ? "curtain10" : "curtain3";
    setTimeout(async () => {
      if (document.hidden || sessionError || !due(Date.now())) return;
      const now = Date.now();
      const at = [...read().at.filter((t) => now - t < WINDOW), now];
      try { localStorage.setItem(KEY, JSON.stringify({ at })); } catch (e) { /* 저장 불가 */ }
      let ok = false;
      try { await ip.requestReview(); ok = true; } catch (e) { /* 실패도 센다 */ }
      Shop.track("review_native", { trigger, n: at.length, result: ok ? "ok" : "fail" });
    }, 2600);
  }
  return { afterCurtain };
})();
