"use strict";
/* 더빙 파티 — 세이브(영구). 판 하나(파티)는 저장하지 않는다 — 최근 더빙 3편의 녹음만 기기 안에 따로 남는다(dubs.js). */
const SAVE_KEY = "dubparty_v1";

function newState() {
  return {
    version: 1, plays: 0, relays: 0, lines: 0, bestTiming: 0, popBest: 0,
    /* 설정 — 소리 크기(0~1) · 녹음실 원음 자동 재생 · 언어 */
    settings: { bgm: 0.8, sfx: 0.8, guide: true, lang: "ko" },
    /* 상점 — 젬 · 산 것(프리미엄·스타터·앵커) · 영구로 연 팩 · 오늘 하루 연 팩(packId → 날짜) · 첫 구매 2배 쓴 묶음 */
    gems: 0, owned: {}, packs: [], filmed: {}, acts: {}, tops: {}, packDay: {}, gemFirst: {},
    /* 광고 — 오늘 본 보상형 수 · 마지막 전면 뒤 커튼콜 수 · 받은 이정표 */
    adDay: { date: "", n: 0 }, sinceInter: 0, got: {},
    /* 오늘의 무대(daily.js) — 본 날 중 가장 늦은 날 · 할 일 센 수·받음 · 출석 받은 날·누적 · 오늘의 대사 마친 날·점수 */
    daily: { day: "", n: {}, paid: {}, attendDay: "", attendN: 0, lineDay: "", lineScore: 0 },
    /* 내일의 장면(guest.js) — 지금 열린 장면 · 약속한 장면과 약속한 날 · 몇 번째 · 해 본 장면 */
    guest: { open: "", next: "", day: "", n: 0, seen: "" },
    /* 첫 실행에 녹음실로 바로 보냈나(hub.js start) — 한 번만. 뒤로 나온 사람은 그 뒤로 홈에서 시작한다 */
    direct: 0,
  };
}
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && s.version === 1) { const n = newState(); return { ...n, ...s, settings: { ...n.settings, ...(s.settings || {}) } }; }
  } catch (e) { /* 새 세이브 */ }
  return newState();
}
let state = loadState();

function saveState() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* 저장 불가 = 이번 회차만 */ }
  try {
    const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Preferences;
    if (P) P.set({ key: SAVE_KEY, value: JSON.stringify(state) });
  } catch (e) { /* 웹 */ }
}
