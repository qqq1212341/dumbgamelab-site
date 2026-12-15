"use strict";
/* 더빙 파티 서비스워커. JS/CSS/HTML 변경 시 CACHE 버전 +1. 에셋 추가 시 tools/gen_sw_assets.js 로 목록 재생성. */
const CACHE = "dubparty-v31";
const CACHE_SCOPE = "dubparty-";   // activate 에서 **내 캐시만** 지우기 위한 접두
// === ASSETS:BEGIN (tools/gen_sw_assets.js 자동 생성) ===
const ASSETS = [
  "./index.html",
  "./manifest.json",
  "./src/stage-ui.css",
  "./src/stage-room.css",
  "./src/stage-shell.css",
  "./src/stage-booth.css",
  "./src/stage-game.css",
  "./src/stage-game-shell.css",
  "./js/audio-env.js",
  "./js/analytics.js",
  "./data/clips.js",
  "./data/clips-timing.js",
  "./js/clip-locale.js",
  "./data/packs.js",
  "./js/config.js",
  "./js/config-shop.js",
  "./js/assets.js",
  "./js/state.js",
  "./js/shop.js",
  "./js/ads.js",
  "./js/review.js",
  "./js/audio.js",
  "./js/sound.js",
  "./js/scene.js",
  "./js/ui.js",
  "./js/screens-party.js",
  "./js/screens-booth.js",
  "./js/screens-show.js",
  "./js/screens-popcorn.js",
  "./js/screens-shell.js",
  "./js/export.js",
  "./js/net.js",
  "./js/screens-room.js",
  "./js/game.js",
  "./js/daily.js",
  "./js/dubs.js",
  "./js/notify.js",
  "./js/invite.js"
];
// === ASSETS:END ===
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(ASSETS.map(u => c.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});
self.addEventListener("activate", e => {
  /* ★ 내 캐시만 지운다 — `k !== CACHE` 는 오리진의 *모든* 캐시를 지운다(github.io 는 단일
     오리진이라 게임 포털·대시보드·다른 게임 캐시까지 날아간다). 경로가 아니라 오리진 단위다. */
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(CACHE_SCOPE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  // 코드(html/js/css)는 네트워크 우선, 에셋은 캐시 우선
  const isCode = /\.(html|js|css)$/.test(url.pathname) || url.pathname.endsWith("/");
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if(isCode){
      try{ const net = await fetch(e.request); c.put(e.request, net.clone()); return net; }
      catch(_){ return (await c.match(e.request)) || (await c.match("./index.html")); }
    }
    const hit = await c.match(e.request);
    if(hit) return hit;
    try{ const net = await fetch(e.request); c.put(e.request, net.clone()); return net; }catch(_){ return hit; }
  })());
});
