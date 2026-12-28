"use strict";
/* 더빙 파티 — 스토어 리뷰 요청(@capacitor-community/in-app-review). 득 본 직후 두 자리에서만 부른다:
 * 영상을 저장·공유한 직후 · 셋째 결과(그 뒤로는 아직 한 번도 안 물은 사람만 — 이미 셋을 넘긴 손님도 한 번은 만난다).
 * 365일에 3번 · 요청 사이 14일 · 오류 난 세션은 건너뜀 · 보상과 안 묶는다 · 감정 거르기 없음.
 * 녹음실·시사 중이거나 알림 허락을 방금 물었으면 넘긴다. 원스토어·갤럭시 빌드(__DGL_STORE__)는 Play 리뷰를 부르지 않는다. 웹·로컬은 무동작. */
const REVIEW = (() => {
  const KEY = "dubparty.review.v1", FIRST = 3, MAX = 3, WINDOW = 365 * 864e5, GAP = 14 * 864e5;
  let sessionError = false;
  addEventListener("error", () => { sessionError = true; });
  addEventListener("unhandledrejection", () => { sessionError = true; });
  const plugin = () => { try { return window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() ? Capacitor.Plugins.InAppReview : null; } catch (e) { return null; } };
  const read = () => { try { const r = JSON.parse(localStorage.getItem(KEY) || "null"); if (r && Array.isArray(r.at)) return r; } catch (e) { /* 새 장부 */ } return { at: [] }; };
  const due = (now) => { const rc = read().at.filter((t) => now - t < WINDOW); return rc.length < MAX && (!rc.length || now - Math.max(...rc) >= GAP); };
  const quiet = () => !document.hidden && !["booth", "premiere"].includes(UI.root().dataset.screen) && !(NOTIFY && NOTIFY.recent());

  function ask(trigger) {
    const ip = plugin();
    if (!ip || sessionError || ["onestore", "galaxy"].includes(window.__DGL_STORE__ || "") || !due(Date.now())) return;
    setTimeout(async () => {
      if (sessionError || !quiet() || !due(Date.now())) return;
      const now = Date.now();
      const at = [...read().at.filter((t) => now - t < WINDOW), now];
      try { localStorage.setItem(KEY, JSON.stringify({ at })); } catch (e) { /* 저장 불가 */ }
      let ok = false;
      try { await ip.requestReview(); ok = true; } catch (e) { /* 실패도 센다 */ }
      Shop.track("review_native", { trigger, n: at.length, result: ok ? "ok" : "fail" });
    }, 2600);
  }
  /** 결과 화면이 떴다(시사를 n 번 봤다) */
  function afterResult(n) { if (n >= FIRST && !read().at.length) ask("result3"); }
  /** 영상이 폰에 저장되거나 공유됐다 — 모든 저장 화면이 거치는 Export.deliver 의 결과를 본다 */
  function watchShare() {
    const deliver = Export.deliver;
    Export.deliver = async (...a) => {
      const r = await deliver(...a);
      if (r === "saved" || r === "shared") ask("share");
      return r;
    };
  }
  return { afterResult, watchShare, saved: () => ask("share") };
})();
