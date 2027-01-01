/* ╔══════════════════════════════════════════════════════════════════════════╗
   ║ DGL 크로스 프로모 **웹 어댑터** — 타이쿤 엔진 밖의 JS 게임(Vite·바닐라·TD)이  ║
   ║ import 하는 한 장. 규칙은 `xpromo-core.js`, 목록·문구·그림은 카탈로그.         ║
   ║ 게임마다 사본을 만들지 마라 — import 한다(경로 별칭 `@xpromo` 권장).           ║
   ╚══════════════════════════════════════════════════════════════════════════╝

   장치 넷 중 이 판이 하는 것:
     ① 귀속 — 모든 링크에 utm_medium=xpromo · 받는 쪽 `xpromo_install`(웹 쿼리·안드로이드 설치 리퍼러)
     ② 하우스 광고 — 전면이 못 채워졌을 때(`maybeHouseAd(reason)`) 다른 게임 한 장
     ③ 결과 카드 — 판/하루 결과 화면에 3번에 한 번 «다른 가게» 한 줄(`resultRow(n)`) — 타이쿤의 정산 카메오와 같은 차례
     ④ 다른 게임 목록 — `openMoreGames()`
   이웃 가게 코드(보상)는 타이쿤 엔진 판에만 있다 — 보상 지갑을 아는 쪽이 엔진뿐이다.
   ⑤ 보상(rules.json reward · 2026-12-10 사장님) — 게임이 `onReward(key, n, src)` 지갑 콜백을 주면 켜진다:
      «다른 게임» 카드를 눌러 스토어에 다녀오면(안드로이드) 게임마다 · 다른 DGL 게임이 보낸 설치 첫 실행 · 목록 끝 SNS 채널에 다녀오면 채널마다.
      장부 = xpromo-core `makeRewardBook`(localStorage) · 지갑에 넣은 키는 장부가 기억한다(콜백이 false 를 돌려주면 다음에 다시).
      카드·채널 배지 그림 = `gemIcon`(그 게임의 젬 그림 주소). 없으면 배지 없이 보상만.
      젬 대신 자기 화폐로 바꿔 넣는 게임은 `rewardScale`(젬 1 당 화폐)을 준다 — 배지가 실제로 받는 양을 보인다.

   쓰기:
     import { initXpromo, openMoreGames, maybeHouseAd, resultRow } from '<레포>/social/promo/xpromo/xpromo-web.js';
     initXpromo({ self: 'bakerydash', track: (n, p) => window.DGL?.track(n, p), catalog: BUNDLED,
                  onReward: (key, n) => wallet.addGems(n), gemIcon: 'assets/gem.png' });
*/
import { HOUSE_AD_POLICY, houseAdArmed, houseAdDue, makeRewardBook, parseXpromoReferrer, pickStoreLink, promotable, rotatePick, tagXpromoLinks, cameoDue } from './xpromo-core.js';

const CACHE_KEY = 'dgl-promo-catalog-v1'; // 타이쿤 엔진 promoCatalog 와 같은 캐시 — 한 기기 한 목록
const ARRIVE_DONE = 'dgl-xpromo-arrived-v1';
const NEXT_KEY = 'dgl-house-ad-next-v1';
const LOCALES = ['ko', 'en', 'ja', 'zh-Hans', 'zh-Hant', 'id', 'th', 'vi', 'tr'];

let cfg = { self: '', bundle: [], order: [], track: () => {}, catalog: null, assetBase: '', enabled: true, onReward: null, gemIcon: '', rewardScale: 1 };
const house = { lastAt: 0, shown: 0, next: 0 };

function store(k, v) {
  try {
    if (v === undefined) return localStorage.getItem(k);
    localStorage.setItem(k, v);
  } catch (e) { /* 사생활 모드 — 기억 못 할 뿐이다 */ }
  return null;
}

/** 내가 품은 slug 전부 — self + bundle. 모음 앱의 «다른 게임»에서 같은 묶음이 빠지는 근거 */
export function mySlugs() {
  return [...new Set([cfg.self, ...(cfg.bundle || [])].filter(Boolean))];
}

/** 지금 쓸 카탈로그 — 원격 캐시가 번들보다 새 버전이면 캐시 */
export function catalogNow() {
  const bundled = cfg.catalog || (typeof window !== 'undefined' && window.DGL_CATALOG) || { games: [], brand: {} };
  try {
    const c = JSON.parse(store(CACHE_KEY) || 'null');
    if (c && c.data && Array.isArray(c.data.games) && (c.data.version || 0) > (bundled.version || 0)) return c.data;
  } catch (e) { /* 깨진 캐시 */ }
  return bundled;
}

function refreshRemote() {
  const url = catalogNow().catalogUrl;
  if (!url || typeof fetch !== 'function') return;
  fetch(url, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (d && Array.isArray(d.games) && d.games.length && d.brand) store(CACHE_KEY, JSON.stringify({ at: Date.now(), data: d })); })
    .catch(() => {});
}

function lang() {
  const tag = (typeof document !== 'undefined' && document.documentElement.getAttribute('lang')) || (typeof navigator !== 'undefined' && navigator.language) || 'ko';
  const low = String(tag).replace('_', '-').toLowerCase();
  if (low.startsWith('zh')) return /hant|-(tw|hk|mo)\b/.test(low) ? 'zh-Hant' : 'zh-Hans';
  const b = low.split('-')[0];
  return LOCALES.includes(b) ? b : 'en'; // 카탈로그에 없는 말(es·pt·ru …)에 한국어가 뜨면 아무도 못 읽는다
}

/** 카탈로그 칸의 언어별 값 — 그 말이 없으면 영어, 그것도 없으면 원문 */
export function txt(o, field) {
  const l = lang();
  const at = (k) => (o && o.i18n && o.i18n[k] && o.i18n[k][field]) || '';
  return at(l) || (l !== 'ko' && at('en')) || (o && o[field]) || '';
}

export function isIOS() {
  const cap = typeof window !== 'undefined' && window.Capacitor;
  if (cap && typeof cap.getPlatform === 'function') return cap.getPlatform() === 'ios';
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  return /iPad|iPhone|iPod/.test(ua);
}

/**
 * 부팅 한 번. `enabled:false` 면(앱인토스·포털처럼 외부 홍보 금지) 아무 자리도 안 생긴다.
 * 웹 쿼리와 안드로이드 설치 리퍼러에서 «다른 DGL 게임이 보냈나» 를 읽어 `xpromo_install` 을 기기당 한 번 쏜다.
 */
export function initXpromo(o) {
  cfg = { ...cfg, ...o };
  /* 포털 빌드(core/tools/web/shim/portal-shim.js 가 __DGL_PORTAL_NAME 을 세운다)는 밖으로 나가는 링크 금지 — 하우스 광고·다른 게임·결과 줄을 전부 끈다 */
  if (typeof window !== 'undefined' && window.__DGL_PORTAL_NAME) cfg.enabled = false;
  if (!cfg.enabled) return;
  refreshRemote();
  listenResume();
  payRewards();
  if (typeof location !== 'undefined') captureArrival(location.search, 'web');
  const plug = typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.InstallReferrer;
  if (plug && typeof plug.getReferrer === 'function' && !isIOS()) {
    plug.getReferrer().then((r) => r && typeof r.referrer === 'string' && captureArrival(r.referrer, 'play')).catch(() => {});
  }
}

export function captureArrival(search, via) {
  try {
    const a = parseXpromoReferrer(search);
    if (!a || mySlugs().includes(a.from) || store(ARRIVE_DONE)) return false;
    store(ARRIVE_DONE, a.from);
    cfg.track('xpromo_install', { from: a.from, to: cfg.self, place: a.place, via });
    book().arrival(a.from);
    payRewards();
    return true;
  } catch (e) {
    return false;
  }
}

/** 보낼 수 있는 다른 게임들 */
/** 이 기기 — 폰이면 자기 스토어 것만 보낸다(core pickStoreLink), 컴퓨터 브라우저면 아무 스토어 페이지나 */
export function device() {
  if (isIOS()) return 'ios';
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  return /Android/i.test(ua) || (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === 'android') ? 'android' : 'desktop';
}

export function others() {
  /* 한국어 이름뿐인 게임은 다른 말 손님에게 안 보인다 — 못 읽는 카드다 */
  const readable = (g) => lang() === 'ko' || !/[가-힣]/.test(txt(g, 'title'));
  const list = promotable(catalogNow().games || [], mySlugs(), device()).filter(readable);
  /* 게임이 준 추천 순서(order) — 적힌 것 먼저, 나머지는 카탈로그 차례 그대로 */
  const at = (g) => { const i = (cfg.order || []).indexOf(g.slug); return i < 0 ? 999 : i; };
  return list.map((g, i) => [g, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map((x) => x[0]);
}

export function linkFor(g, place) {
  if (!g || !g.links) return null;
  return pickStoreLink(tagXpromoLinks(g.links, { from: cfg.self || 'dgl', place, pt: (catalogNow().brand || {}).applePt }), isIOS(), undefined, device() === 'desktop');
}

export function sendTo(g, place) {
  const link = linkFor(g, place);
  if (!link) return false;
  cfg.track('xpromo_tap', { from: cfg.self, to: g.slug, place, platform: device() });
  if (cfg.onReward) book().armVisit(g.slug, device());
  try { window.open(link, '_blank'); } catch (e) { /* 웹뷰가 막으면 그만 */ }
  return true;
}

// ── 보상 장부 ─────────────────────────────────────────────────────────────────────

function book() {
  return makeRewardBook({ get: (k) => store(k), set: (k, v) => store(k, v) }, { self: cfg.self, track: (n, p) => cfg.track(n, p) });
}

/** 게임 지갑 콜백을 나중에 꽂는다(지갑이 부팅 뒤에 생기는 게임) — 꽂자마자 밀린 보상을 넣는다 */
export function setRewardSink(fn, gemIcon, rewardScale) {
  cfg.onReward = fn || null;
  if (gemIcon !== undefined) cfg.gemIcon = gemIcon;
  if (rewardScale !== undefined) cfg.rewardScale = rewardScale;
  payRewards();
}

/** 번 젬 중 지갑에 안 넣은 것을 넣는다 — 넣은 수 합 */
export function payRewards() {
  if (!cfg.onReward || !cfg.enabled) return 0;
  const b = book();
  let sum = 0;
  for (const r of b.due()) {
    let ok = true;
    try { ok = cfg.onReward(r.key, r.n, r.key.split(':')[1] || '') !== false; } catch (e) { ok = false; }
    if (!ok) continue;
    b.markPaid(r.key);
    sum += r.n;
    if (typeof document !== 'undefined') for (const n of document.querySelectorAll('[data-dglx-key]')) if (n.getAttribute('data-dglx-key') === r.key) n.remove();
  }
  return sum;
}

/** 돌아왔다(탭·앱 복귀) — 나간 지 awaySec 이상이면 장부에 벌고 지갑에 넣는다. 번 젬(없으면 0) */
export function rewardResumed(now) {
  if (!cfg.onReward || !cfg.enabled) return 0;
  const n = book().resumed(now);
  if (n) payRewards();
  return n;
}

let resumeHooked = false;
function listenResume() {
  if (resumeHooked || typeof document === 'undefined') return;
  resumeHooked = true;
  const on = () => { if (document.visibilityState !== 'hidden') rewardResumed(); };
  document.addEventListener('visibilitychange', on);
  window.addEventListener('focus', on);
}

/** 이 게임 카드에 걸린 젬(배지) — 보상이 꺼졌거나 받았거나 이 기기가 못 받으면 0 */
export function visitGems(g) {
  return cfg.onReward && cfg.enabled && g ? book().visitGems(g.slug, device()) : 0;
}

/** SNS 채널(catalog brand.social) — 이 언어 링크가 있는 것만 [{id, name, url, gems}] · 보상이 꺼졌으면 gems 0 */
export function socialChannels() {
  if (!cfg.enabled) return [];
  const list = book().social((catalogNow().brand || {}).social, lang());
  return cfg.onReward ? list : list.map((c) => ({ ...c, gems: 0 }));
}

/** SNS 채널 열기 — 돌아오면 채널마다 한 번 번다 */
export function follow(id) {
  const c = socialChannels().find((x) => x.id === id);
  if (!c) return false;
  cfg.track('xpromo_tap', { from: cfg.self, to: 'sns:' + id, place: 'social' });
  if (c.gems > 0) book().armSocial(id);
  try { window.open(c.url, '_blank'); } catch (e) { /* 웹뷰가 막으면 그만 */ }
  return true;
}

/** 배지에 쓸 수 — 게임이 젬을 자기 화폐로 바꿔 넣으면(`rewardScale` = 젬 1 당 화폐) 실제로 받는 양을 보인다 */
export function rewardShown(n) {
  return Math.round(n * (Number(cfg.rewardScale) > 0 ? Number(cfg.rewardScale) : 1));
}

/** 젬 배지 — 그 게임의 젬(화폐) 그림 + «+N»(글자 없이 · 실제로 받는 양). 그림이 없으면 null */
function gemBadge(n, key) {
  if (!n || !cfg.gemIcon) return null;
  n = rewardShown(n);
  const b = el('span', 'dglx-gem');
  b.setAttribute('data-dglx-key', key);
  const im = el('img'); im.src = cfg.gemIcon; im.alt = '';
  b.append(im, el('b', '', '+' + n));
  return b;
}

function ui(key) {
  const u = catalogNow().ui || {};
  return txt(u, key) || u[key] || '';
}

/* 그림 — `assetBase` 를 주면(게임이 sync 로 번들에 구운 경우) 번들, 아니면 게임 포털의 원격 주소(카탈로그 iconUrl·shotUrl).
   원격만 쓰면 오프라인에선 그림 없이 글자 카드로 뜬다(카드 자체는 뜬다). */
function icon(g) {
  return cfg.assetBase ? `${cfg.assetBase}${g.slug}.png` : g.iconUrl || '';
}
function shot(g) {
  if (!g.shot && !g.shotUrl) return '';
  return cfg.assetBase ? `${cfg.assetBase}${g.slug}-shot.webp` : g.shotUrl || '';
}

// ── 화면(DOM) ─────────────────────────────────────────────────────────────────────

const CSS = `
.dglx-dim{position:fixed;inset:0;z-index:2147483000;background:rgba(30,20,12,.62);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;font-family:inherit}
.dglx-card{width:min(340px,100%);max-height:92vh;overflow:auto;background:#fff6e6;border:4px solid #8a5a34;border-radius:18px;padding:14px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:10px;color:#4a2f1c;text-align:center;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.dglx-shot{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px;pointer-events:none}
.dglx-card h3{margin:0;font-size:20px;line-height:1.15}
.dglx-card p{margin:0;font-size:13px;line-height:1.35;color:#7a5a40;word-break:keep-all}
.dglx-row{display:flex;gap:8px;width:100%}
.dglx-btn{flex:1 1 0;min-height:48px;padding:0 12px;border-radius:12px;border:3px solid #8a5a34;font:inherit;font-size:16px;font-weight:700;cursor:pointer;box-shadow:0 2px 0 #8a5a34;-webkit-tap-highlight-color:transparent}
.dglx-btn.dglx-go{background:#b84e16;color:#fff}.dglx-btn.dglx-back{background:#6fd0c4;color:#24504a}
.dglx-more{width:min(420px,100%);height:min(92vh,760px);max-height:92vh;overflow:hidden;align-items:stretch;gap:10px}
.dglx-ghead{display:flex;align-items:center;justify-content:space-between;gap:10px;flex:0 0 auto}
.dglx-ghead h3{text-align:left;flex:1 1 auto;min-width:0}
.dglx-ghead .dglx-btn{flex:0 0 auto;min-width:92px;min-height:44px;font-size:14px}
.dglx-grid{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-content:start;grid-auto-rows:max-content;padding:2px 2px 6px}
.dglx-gc{display:flex;flex-direction:column;min-width:0;background:#fffaf0;border:3px solid #c99a6b;border-radius:12px;overflow:hidden;cursor:pointer;text-align:left;box-shadow:0 2px 0 #c99a6b;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.dglx-gtop{grid-column:1/-1}.dglx-gtop .dglx-gart{aspect-ratio:16/9}.dglx-gtop .dglx-gt{font-size:18px}.dglx-gtop .dglx-gl{font-size:13px}
.dglx-gart{flex:0 0 auto;aspect-ratio:4/3;width:100%;display:grid;place-items:center;overflow:hidden}
.dglx-gshot{grid-area:1/1;width:100%;height:100%;object-fit:cover;pointer-events:none}
.dglx-gbig{display:none;grid-area:1/1;width:44%;aspect-ratio:1;border-radius:22%;object-fit:cover;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.28);pointer-events:none}
.dglx-gini{display:none;grid-area:1/1;font-size:44px;font-weight:800;color:#fff}
.dglx-gico{width:44px;height:44px;margin:-22px 0 0 8px;border-radius:12px;object-fit:cover;border:3px solid #fff;box-shadow:0 2px 5px rgba(0,0,0,.3);background:#fff;box-sizing:border-box;flex:0 0 auto;pointer-events:none}
.dglx-nos .dglx-gbig,.dglx-nos .dglx-gini{display:block}
.dglx-nos .dglx-gico{display:none}
.dglx-nos .dglx-gbody{padding-top:8px}
.dglx-noico .dglx-gini{display:block}
.dglx-gbody{display:flex;flex-direction:column;gap:3px;padding:4px 9px 6px;min-width:0;flex:1 1 auto}
.dglx-gt{font-size:14px;line-height:1.2;font-weight:800;color:#4a2f1c;word-break:keep-all;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.dglx-gl{font-size:11.5px;line-height:1.3;color:#7a5a40;word-break:keep-all;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.dglx-gget{margin:2px 9px 9px;min-height:44px;border-radius:999px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:15px;font-weight:800;box-shadow:0 2px 0 rgba(0,0,0,.28)}
.dglx-res{color:#4a2f1c;display:flex;align-items:center;gap:10px;background:#fffaf0;border:3px solid #c99a6b;border-radius:12px;padding:6px 8px;min-height:56px;box-sizing:border-box;width:100%;text-align:left;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.dglx-res img{width:44px;height:44px;border-radius:12px;flex:0 0 44px;object-fit:cover;pointer-events:none}
.dglx-res .tx{flex:1 1 auto;min-width:0}.dglx-res b{display:block;font-size:14px}.dglx-res span{display:block;font-size:11px;color:#7a5a40}
.dglx-res .dglx-btn{flex:0 0 auto;min-width:76px;min-height:44px;font-size:14px}
.dglx-gem{display:inline-flex;align-items:center;gap:2px;margin-left:6px;padding:2px 7px 2px 3px;border-radius:999px;background:rgba(0,0,0,.26);font-size:13px;font-weight:800;color:#fff;line-height:1}
.dglx-gem img{width:20px;height:20px;object-fit:contain;pointer-events:none}
.dglx-sns{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;padding-top:4px}
.dglx-sbtn{flex:1 1 100%;min-width:0;min-height:48px;padding:0 8px;border-radius:12px;border:3px solid #8a5a34;background:#fffaf0;color:#4a2f1c;font:inherit;font-size:14px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 0 #8a5a34;-webkit-tap-highlight-color:transparent}
.dglx-sbtn .dglx-gem{background:#8a5a34}
`;

function ensureCss() {
  if (document.getElementById('dglx-css')) return;
  const s = document.createElement('style');
  s.id = 'dglx-css';
  s.textContent = CSS;
  document.head.append(s);
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

let open = null;
function closeOpen() {
  if (open) open.remove();
  open = null;
}

/** 한 게임 카드(실플레이 그림·제목·한 줄·[돌아가기][받기]). 띄웠으면 true */
export function openGameCard(g, place, onClose) {
  const get = ui('get');
  const back = ui('back');
  if (!cfg.enabled || !g || open || !get || !back) return false;
  ensureCss();
  cfg.track('xpromo_view', { from: cfg.self, to: g.slug, place });
  const dim = el('div', 'dglx-dim');
  const card = el('div', 'dglx-card');
  const src = shot(g);
  if (src) { const im = el('img', 'dglx-shot'); im.src = src; im.alt = ''; card.append(im); }
  card.append(el('h3', '', txt(g, 'title')), el('p', '', txt(g, 'hook')));
  const row = el('div', 'dglx-row');
  const done = () => { closeOpen(); onClose && onClose(); };
  const b1 = el('button', 'dglx-btn dglx-back', back); b1.onclick = done;
  const b2 = el('button', 'dglx-btn dglx-go', get);
  /* 하우스 광고만 «받기» 무장 지연 — 안 부른 카드가 연타 중에 떠서 눌린다. 사용자가 연 카드(trace 등)는 즉시 */
  const t0 = Date.now();
  const guard = place === 'house_ad';
  if (guard) {
    b2.style.opacity = '.5';
    setTimeout(() => { b2.style.opacity = ''; }, HOUSE_AD_POLICY.armMs);
  }
  b2.onclick = () => { if (guard && !houseAdArmed(t0, Date.now())) return; sendTo(g, place); done(); };
  row.append(b1, b2);
  card.append(row);
  card.addEventListener('click', (e) => e.stopPropagation());
  dim.addEventListener('click', done);
  dim.append(card);
  document.body.append(dim);
  open = dim;
  return true;
}

/** 전면이 끝난 결과로 부른다 — 못 채운 날(not-ready·error)이고 차례면 한 장. 띄웠으면 true */
export function maybeHouseAd(reason, onClose, now = Date.now()) {
  if (!cfg.enabled || !houseAdDue(reason, house, now)) return false;
  const list = others();
  const n = Number(store(NEXT_KEY)) || 0;
  const g = rotatePick(list, n);
  if (!g || !openGameCard(g, 'house_ad', onClose)) return false;
  house.shown += 1;
  house.lastAt = now;
  store(NEXT_KEY, String(n + 1));
  return true;
}

/** 한줄평 — 그 언어 line → 그 언어 subtitle(비한국어). 한국어는 line → subtitle. txt() 는 한국어 값으로 새므로 직접 고른다 */
export function lineOf(g) {
  const l = lang();
  const t = (g && g.i18n && g.i18n[l]) || {};
  if (l === 'ko') return (g && (g.line || g.subtitle)) || '';
  const e = (g && g.i18n && g.i18n.en) || {};
  return t.line || t.subtitle || e.line || e.subtitle || '';
}

/** 받기 알약 바탕 — accent 에 흰 글자가 안 읽히면 읽힐 때까지 어둡게 */
function btnColor(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  let c = m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : [240, 138, 75];
  const lum = (v) => { const f = v.map((x) => { const y = x / 255; return y <= 0.03928 ? y / 12.92 : ((y + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  for (let i = 0; i < 12 && 1.05 / (lum(c) + 0.05) < 3.2; i++) c = c.map((x) => Math.round(x * 0.88));
  return `rgb(${c.join(',')})`;
}

/** 갤러리 카드 한 장 — 실플레이 그림 4:3 · 걸친 아이콘 · 제목 · 한줄평 · 받기. 그림이 없으면 accent 판 + 큰 아이콘 */
function galleryCard(g) {
  const accent = /^#[0-9a-f]{6}$/i.test(g.accent || '') ? g.accent : '#f08a4b';
  const get = ui('get');
  const it = el('div', 'dglx-gc');
  it.setAttribute('role', 'button');
  const art = el('div', 'dglx-gart');
  art.style.background = accent;
  const sm = el('img', 'dglx-gico');
  const big = el('img', 'dglx-gbig');
  const noArt = () => { it.classList.add('dglx-nos'); };
  const noIcon = () => {
    sm.remove(); big.remove();
    it.classList.add('dglx-noico');
    art.append(el('span', 'dglx-gini', (txt(g, 'title') || '?').trim().slice(0, 1)));
  };
  const s = shot(g);
  if (s) {
    const im = el('img', 'dglx-gshot'); im.alt = '';
    im.onerror = () => { im.remove(); noArt(); };
    im.src = s; art.append(im);
  } else noArt();
  for (const im of [big, sm]) { im.alt = ''; im.onerror = noIcon; im.src = icon(g); }
  art.append(big);
  it.append(art, sm);
  const body = el('div', 'dglx-gbody');
  body.append(el('b', 'dglx-gt', txt(g, 'title')), el('span', 'dglx-gl', lineOf(g)));
  const btn = el('div', 'dglx-gget', get);
  btn.style.background = btnColor(accent);
  const badge = gemBadge(visitGems(g), 'xp:visit:' + g.slug);
  if (badge) btn.append(badge);
  it.append(body, btn);
  it.onclick = () => sendTo(g, 'more_games');
  return it;
}

/** 다른 게임 목록(이 게임 빼고) — 2열 갤러리 */
export function openMoreGames(onClose) {
  const back = ui('back');
  if (!cfg.enabled || open || !back) return false;
  ensureCss();
  const dim = el('div', 'dglx-dim');
  const card = el('div', 'dglx-card dglx-more');
  const head = el('div', 'dglx-ghead');
  const done = () => { closeOpen(); onClose && onClose(); };
  const b = el('button', 'dglx-btn dglx-back', back); b.onclick = done;
  head.append(el('h3', '', ui('more') || (catalogNow().brand || {}).name || ''), b);
  const list = el('div', 'dglx-grid');
  for (const g of others()) {
    cfg.track('xpromo_view', { from: cfg.self, to: g.slug, place: 'more_games' });
    const c = galleryCard(g);
    if (!list.childElementCount && (cfg.order || [])[0] === g.slug) c.classList.add('dglx-gtop'); // 제일 추천 = 맨 위 넓게
    list.append(c);
  }
  const sns = socialChannels();
  if (sns.length) {
    const row = el('div', 'dglx-sns');
    for (const c of sns) {
      const sb = el('button', 'dglx-sbtn', c.name);
      const badge = gemBadge(c.gems, 'xp:sns:' + c.id);
      if (badge) sb.append(badge);
      sb.onclick = () => follow(c.id);
      row.append(sb);
    }
    list.append(row);
  }
  card.append(head, list);
  card.addEventListener('click', (e) => e.stopPropagation());
  dim.addEventListener('click', done);
  dim.append(card);
  document.body.append(dim);
  open = dim;
  return true;
}

/** «다른 게임» 버튼 글자 — 카탈로그 말 */
export function moreGamesLabel() {
  return ui('more');
}

/**
 * 판/하루 결과 화면의 한 줄 — `n` 번째 결과(1부터)가 차례면 요소를, 아니면 null.
 * 차례는 타이쿤 정산 카메오와 같다(3번에 한 번, 첫 3번 전엔 없음). 사람(카메오)이 있는 게임은 그 사람을, 없으면 게임 이름을.
 */
export function resultRow(n) {
  const get = ui('get');
  if (!cfg.enabled || !get || !cameoDue(n, false)) return null;
  const g = rotatePick(others(), Math.floor(n / 3));
  if (!g) return null;
  ensureCss();
  cfg.track('xpromo_view', { from: cfg.self, to: g.slug, place: 'result' });
  const row = el('div', 'dglx-res');
  const im = el('img'); im.src = icon(g); im.alt = '';
  const t = el('div', 'tx');
  t.append(el('b', '', txt(g, 'cameoName') || txt(g, 'title')), el('span', '', txt(g, 'cameoRole') || txt(g, 'subtitle')));
  const b = el('button', 'dglx-btn dglx-go', get);
  b.onclick = (e) => { e.stopPropagation(); sendTo(g, 'result'); };
  row.append(im, t, b);
  return row;
}

/** 시험용 */
export function _resetForTest() {
  house.lastAt = 0; house.shown = 0; house.next = 0; open = null;
  cfg = { self: '', bundle: [], order: [], track: () => {}, catalog: null, assetBase: '', enabled: true, onReward: null, gemIcon: '', rewardScale: 1 };
}
