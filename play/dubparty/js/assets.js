"use strict";
/* 더빙 파티 — 그림 경로·미리 읽기. 그림은 전부 나노바나나3 로 구운 파일(assets/img). */
const ASSET_NAMES = [
  "bg-stage", "frame", "plaque", "popcorn", "bucket",
  "av-rabbit", "av-dog", "av-hamster", "av-bear", "av-fox", "av-frog",
  "ic-mic", "ic-speaker", "ic-retry", "ic-play", "ic-share", "ic-next", "ic-clock", "ic-chat", "ic-trophy",
  "ic-gear", "ic-gem", "ic-lock", "ic-ad", "ic-day", "ic-stamp", "offer-starter", "offer-vip",
  "rec-key", "gl-mic", "gl-speaker", "gl-retry", "gl-play", "gl-next",
];
/** 손님 영상으로 만든 장면(js/myclips.js)의 그림·영상 — 이름 → 이 폰 안의 주소 */
const LOCAL_MEDIA = {};
const IMG = (name) => LOCAL_MEDIA[name] || `assets/img/${name}.webp`;
/** 움직이는 컷(구운 짧은 영상 · 소리 없음) — 컷에 vid 가 있으면 그림 위에 튼다 */
const VID = (name) => LOCAL_MEDIA["v:" + name] || `assets/vid/${name}.mp4`;
const _imgs = {};
/** 클립 컷 — 첫 컷(목록 썸네일)만 부팅 때 · 나머지 컷은 부팅 뒤 한 장씩(첫 로딩을 클립 수에 묶지 않는다) */
const _cuts = (first) => {
  const out = [];
  for (const c of (window.CLIPS_DATA || { clips: [] }).clips) {
    for (const k of first ? c.cuts.slice(0, 1) : c.cuts.slice(1)) if (!out.includes(k.img)) out.push(k.img);
    for (const r of first ? [] : c.roles) if (!out.includes(r.portrait.img)) out.push(r.portrait.img);
  }
  return out;
};
function _load(name, cb) {
  if (_imgs[name]) { if (cb) cb(); return; }
  const im = new Image();
  im.onload = im.onerror = () => cb && cb();
  im.src = IMG(name);
  _imgs[name] = im;
}
/* 메모리 경고 — 네이티브 가드가 «dgl:memory-warning» 으로 넘긴다(core/tools/crash/native). 받으면 남은 미리 읽기를 멈추고 첫 화면에 없는 컷을 놓는다
 * (Redmi 12C 가 경고를 잇달아 받다 44초 만에 웹뷰가 죽었다 · t-261216-d8hy). 기기 램이 2GB 이하면 처음부터 이 길. 컷은 쓸 때 다시 받는다.
 * ★ 놓기는 경고마다 한다 — 처음부터 LOW_MEM 인 2GB 폰은 경고를 받아도 아무것도 안 놓았다(t-261225-09g7 · 램 1.8GB 녹음실 종료). */
/* 램이 넉넉한 기기도 남은 램이 바닥이면 같은 길 — 램 4GB 태블릿이 여유 500MB 로 켜져 녹음실에서 메모리 부족(사유 3)으로 꺼졌다. 안드로이드 14 부터는 앞 화면
 * 압박 신호(trim)가 안 와 경고도 못 받는다(t-261225-09g7 · 1.0.23 · android 37). 그래서 ① 메모리 부족으로 꺼졌던 폰은 7일 ② 지금 남은 램이 TIGHT_MB 밑이면 아낀다. */
const TIGHT_MB = 640;   // 표본의 여유 495~507MB + 영상 디코더·광고 웹뷰 몫
const askGuard = (f) => { try { return window.DglCrashAsk && DglCrashAsk[f] ? DglCrashAsk[f]() : null; } catch (e) { return null; } };
/** 지난 판의 끝이 이 모양이면 7일 동안 true — 죽음은 네이티브 가드에게 묻는다(죽기 직전에 쓴 localStorage 는 디스크에 안 남는다) */
function endedBy(why, key) {
  try {
    const last = JSON.parse(askGuard("prevEnd") || "[]");
    if (last[0] === "fg" && why.test(last[1])) localStorage.setItem(key, Date.now());
    return Date.now() - Number(localStorage.getItem(key) || 0) < 7 * 864e5;
  } catch (e) { return false; }
}
/** 지금 남은 램이 바닥인가 — 옛 앱(freeMb 없음)·웹·못 잰 값(-1)은 아니다 */
const tightNow = () => { const mb = askGuard("freeMb"); return typeof mb === "number" && mb >= 0 && mb < TIGHT_MB; };
const SMALL_RAM = !!(navigator.deviceMemory && navigator.deviceMemory <= 2) || endedBy(/^exit reason 3 importance (100|200) /, "dubparty_reclaimed") || tightNow();
let LOW_MEM = SMALL_RAM;
/** 영상을 새로 열기 직전 — 그사이 램이 바닥났으면 이 판은 그림으로 돈다 */
function lowMem() { if (!LOW_MEM && tightNow()) LOW_MEM = true; return LOW_MEM; }
window.addEventListener("dgl:memory-warning", () => {
  LOW_MEM = true;
  for (const n of Object.keys(_imgs)) if (!ASSET_NAMES.includes(n)) delete _imgs[n];
  if (typeof AudioKit !== "undefined") AudioKit.dropGuides();   // 켜는 중(audio.js 를 읽기 전)에도 경고가 온다 — 그땐 놓을 원음이 없다(t-261227-5496)
});
/* 지난 판이 앞 화면에서 네이티브 크래시(OS 사유 5)로 꺼진 폰 — 7일 동안 홈 추천 장면을 혼자 틀지 않고, 장면은 어디서나 영상 없이 그림으로 돈다(scene.js film · export.js still).
 * 화웨이 Kirin 710 이 켠 지 13~16초, 페이지가 뜬 지 4초쯤 홈에서 SIGSEGV 로 꺼졌다 — 혼자 트는 영상이 시작하는 때와 겹친다(스택이 없어 확정은 아니다 · t-261226-xelt). */
const FELL = endedBy(/^exit reason 5 importance 100 /, "dubparty_fell");
function loadAssets(done) {
  const names = [...ASSET_NAMES, ..._cuts(true)];
  let left = names.length;
  const rest = () => { if (LOW_MEM) return; const q = _cuts(false).filter((n) => !_imgs[n]); const next = () => !LOW_MEM && q.length && _load(q.shift(), next); next(); };
  for (const name of names) _load(name, () => { if (--left === 0) { if (done) done(); rest(); } });
}
let CLIPS = [];
async function loadClips() {
  CLIPS = window.CLIPS_DATA.clips.map(ClipLocale.apply);   // data/clips.js · 시각은 화면 언어 원음 기준(js/clip-locale.js)
  PACKS = window.PACKS_DATA || [{ id: "basic", name: __t('일상 대참사 팩'), clips: CLIPS.map((c) => c.id), free: true }];   // data/packs.js
  return CLIPS;
}
/** 클립 번호를 팩 순서로(무료 팩 먼저) — 가로 클립 줄이 잠긴 것부터 보이지 않게 */
function clipOrder() {
  const ids = [...PACKS.flatMap((p) => p.clips), ...CLIPS.map((c) => c.id)];
  return ids.map((id) => CLIPS.findIndex((c) => c.id === id)).filter((i, k, a) => i >= 0 && a.indexOf(i) === k);
}
