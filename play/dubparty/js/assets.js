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
function loadAssets(done) {
  const names = [...ASSET_NAMES, ..._cuts(true)];
  let left = names.length;
  const rest = () => { const q = _cuts(false).filter((n) => !_imgs[n]); const next = () => q.length && _load(q.shift(), next); next(); };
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
