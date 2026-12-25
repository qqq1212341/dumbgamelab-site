"use strict";
/* 화면 말 — 한국어 원문이 키다. 영어 사전(locales/en.js)에 없으면 한국어 그대로 나온다(빠져도 게임은 돈다).
   언어 = ?lang= → 저장값(dgl.lang) → 기기 언어(ko → 한국어 · ja → 일본어 · pt → 브라질 포르투갈어 · tr → 터키어 · 그 밖엔 영어).
   더빙 파티(2026-12-11 기획 v2 (c)3) = 머지 스탬피드 판을 옮겨 왔다 — 영어 → 일본어·브라질 포르투갈어(열린 검색어 나라).
   쓰는 법: __t("끌어서 놓아 봐!") · 값이 낀 문장은 __t("{n}라운드 클리어!", { n }) — 사전 키도 같은 «{n}» 꼴.
   정적 HTML 글자·alt·aria-label 은 아래 DOM 층이 사전에 있는 것만 갈아 끼운다(동적으로 그린 DOM 도 따라간다). */
const LANG = (() => {
  const q = /[?&]lang=([\w-]+)/.exec(location.search);
  const pick = v => {
    v = String(v || "");
    if (/^ko/i.test(v)) return "ko";
    if (/^ja/i.test(v)) return "ja";
    if (/^pt/i.test(v)) return "pt-BR";
    if (/^tr/i.test(v)) return "tr";
    if (/^es/i.test(v)) return "es";
    return "en";
  };
  if (q) return pick(q[1]);
  try { const v = localStorage.getItem("dgl.lang"); if (v) return pick(v); } catch (e) {}
  return pick(navigator.language || (navigator.languages && navigator.languages[0]));
})();

/* 사전 = locales/<언어>.js(window.__DGL_STRINGS — en·ja·pt-BR·tr·es) — 공장 다국어 파이프라인이 만든다(core/docs/i18n-sot.md · check-i18n-complete).
   사전은 스크립트로 굽혀 있고 파싱 중 document.write 로 끼워 넣어, 게임 스크립트가 첫 줄을 돌리기 전에 메모리에 있다(같은 이유 = 공용 드롭인 i18n.js 머리말).
   키가 한국어 원문이라 사전에 없거나 못 불러와도 한국어가 나온다(빈칸·날 키 없음). */
if (LANG !== "ko" && typeof document.write === "function") {
  document.write('<script src="locales/' + LANG + '.js" onerror="window.__DGL_L_FAIL=1"><\/script>');
}
const __dict = () => (LANG !== "ko" && window.__DGL_STRINGS) || null;

/* 값 끼우기 두 꼴 — __t("{n}편", { n }) · 공장 코드모드 꼴 __t("{0}편", n)(자리 번호 = 뒤따르는 인자 순서) */
function __t(s, ...args) {
  const d = __dict();
  let r = (d && Object.prototype.hasOwnProperty.call(d, s) && d[s]) || s;
  const vars = args.length === 1 && args[0] && typeof args[0] === "object" ? args[0] : args;
  if (args.length) r = r.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  return r;
}

if (LANG !== "ko") {
  document.documentElement.lang = LANG;
  /* DOM 층 — 글자만 가진 요소·alt·aria-label·title 중 사전에 있는 것을 영어로. 동적으로 그린 조각도 같이 처리한다 */
  const ATTRS = ["alt", "aria-label", "title", "data-text"];
  const has = k => { const d = __dict(); return !!(k && d && Object.prototype.hasOwnProperty.call(d, k) && d[k]); };
  const tr = root => {
    if (root.nodeType === 3) { const k = root.nodeValue.trim(); if (has(k)) root.nodeValue = root.nodeValue.replace(k, __dict()[k]); return; }
    if (root.nodeType !== 1) return;
    for (const a of ATTRS) { const v = root.getAttribute(a); if (has(v)) root.setAttribute(a, __dict()[v]); }
    for (const c of root.childNodes) tr(c);
  };
  const boot = () => {
    document.title = __t(document.title);
    const d = document.querySelector('meta[name="description"]'); if (d) d.content = __t(d.content);
    const at = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (at) at.content = __t(at.content);
    tr(document.body);
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === "characterData") tr(m.target);
        else if (m.type === "attributes") { const v = m.target.getAttribute(m.attributeName); if (has(v)) m.target.setAttribute(m.attributeName, __dict()[v]); }
        else m.addedNodes.forEach(tr);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  if (document.body) boot(); else document.addEventListener("DOMContentLoaded", boot);
}
