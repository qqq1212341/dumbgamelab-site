// 지갑과 인앱 결제 한 곳. 결제 = 공용 플러그인 core/native/capacitor-store(Capacitor.Plugins.DglStore). 더빙 파티 shop.js 와 같은 규칙:
// 스토어가 가격을 준 상품만 판다 · 소모성은 지급·저장 뒤에 finish · 누르면 결과 사건이 꼭 하나 · 구매 복원은 늘 보인다.
import { SHOP } from './config-shop.js';
import { track } from './track.js';
const KEY = 'sb.wallet', PKEY = 'sb.price', LEDGER = 'https://dgl-iap-validator.iap-validator.workers.dev/ledger';
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
export const W = Object.assign({ gems: 0, owned: {}, got: {}, twice: {}, tx: [], ad: { d: '', n: 0 }, plays: 0, since: 0 }, read(KEY, {}));
export const saveW = () => { try { localStorage.setItem(KEY, JSON.stringify(W)); } catch (e) { /* 저장 못 하면 이번 회차만 */ } };
const subs = [], emit = () => subs.forEach(f => { try { f(); } catch (e) { /* 화면 쪽 실패 */ } });
export const onWallet = f => { subs.push(f); };
export const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
export const premium = () => !!(W.owned.premium || W.owned.anchor);
export const rerolls = () => (W.owned.starter ? 1 : 0) + (premium() ? 1 : 0);          // 무패 도전에서 덤으로 받는 다시 뽑기
export function earn(n, src) { W.gems += n; saveW(); track('gem_earn', { src, n, have: W.gems }); emit(); }
export function spend(n, item) { if (W.gems < n) return false; W.gems -= n; saveW(); track('gem_spend', { item, n, have: W.gems }); emit(); return true; }
export function milestone(k, n) { if (W.got[k]) return false; W.got[k] = 1; earn(n, k.split(':')[0]); return true; }
// ── 스토어 ────────────────────────────────────
const ALL = [SHOP.premium, SHOP.starter, SHOP.anchor].concat(SHOP.gems.map(g => g.id)), price = {}, none = new Set(); let last = read(PKEY, {}), plugin, busy = false, reading = null;
const isGem = id => SHOP.gems.some(g => g.id === id), why = e => String((e && (e.message || e.code)) || e || '').slice(0, 90), canConsume = sp => !!(sp && sp.finish && sp.unfinished), NO_BILLING = /\((3|-2)\)/;
export function store() {
  if (window.DGL_STORE_TEST) return window.DGL_STORE_TEST; if (plugin !== undefined) return plugin; let C = null, os = ''; try { C = window.Capacitor; os = C && C.isNativePlatform() ? C.getPlatform() : ''; } catch (e) { /* 웹 */ }
  const on = os === 'android' ? SHOP.IAP_ANDROID_LIVE : os === 'ios' ? SHOP.IAP_IOS_LIVE : false, sp = on && C.Plugins ? C.Plugins.DglStore : null; plugin = sp && sp.product && sp.purchase && sp.latest && sp.sync ? sp : null; return plugin;
}
export const forSale = id => !!(store() && (price[id] || last[id] && !none.has(id)));
export const priceOf = id => price[id] || last[id] || '';           // @shop-price — 스토어 현지 가격 글자만
export const waiting = () => { const sp = store(); return !!sp && ALL.some(id => !price[id] && !last[id] && !none.has(id) && (!isGem(id) || canConsume(sp))); };
const own = id => id === SHOP.premium ? 'premium' : id === SHOP.anchor ? 'anchor' : id === SHOP.starter ? 'starter' : null;
function grant(id, tx) {
  const k = own(id); if (k) { if (W.owned[k]) return; W.owned[k] = 1; if (k === 'starter') W.gems += SHOP.starterGems; if (k === 'anchor') W.gems += SHOP.anchorGems; }
  else { const g = SHOP.gems.find(x => x.id === id), t = tx && (tx.originalId || tx.id); if (!g || t && W.tx.includes(t)) return; if (t) W.tx = W.tx.concat(t).slice(-30); W.gems += W.twice[id] ? g.n : g.n * 2; W.twice[id] = 1; }
  saveW(); if (tx && tx.jws) fetch(LEDGER, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ event: 'purchase', jws: tx.jws }) }).catch(() => {}); emit();
}
const revoke = id => { const k = own(id); if (k && W.owned[k]) { delete W.owned[k]; saveW(); emit(); } };
const finish = (sp, tx) => { if (canConsume(sp) && tx) sp.finish({ id: tx.id, token: tx.originalId, productId: tx.productId }).catch(e => track('iap_fail', { product: tx.productId, why: 'finish', reason: why(e) })); };
async function rights() { const sp = store(); if (!sp) return; for (const id of ALL.slice(0, 3)) { try { const r = await sp.latest({ id }), tx = r && r.tx; if (tx) { if (tx.revokedAt) revoke(id); else grant(id); } } catch (e) { /* 이 기기 장부 그대로 */ } } }
async function prices(sp) {
  const miss = [], had = Object.keys(price).length; for (const id of ALL) {
    if (price[id] || isGem(id) && !canConsume(sp)) continue;
    try { const p = await Promise.race([sp.product({ id }), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 8e3))]); if (p && p.displayPrice) { price[id] = p.displayPrice; none.delete(id); } else miss.push(id.split('.').pop()); }
    catch (e) { if (NO_BILLING.test(why(e))) none.add(id); else none.delete(id); miss.push(id.split('.').pop() + ':' + why(e).slice(0, 30)); }
  }
  if (Object.keys(price).length > had) { last = Object.assign({}, last, price); try { localStorage.setItem(PKEY, JSON.stringify(last)); } catch (e) { /* 이번 회차만 */ } emit(); } return miss;
}
export function refresh() { const sp = store(); if (!sp || !ALL.some(id => !price[id] && (!isGem(id) || canConsume(sp)))) return Promise.resolve(); if (!reading) { const end = () => { reading = null; }; reading = prices(sp).then(end, end); } return reading; }
const LADDER = [5e3, 20e3, 60e3, 180e3], again = n => { if (waiting()) setTimeout(() => refresh().then(() => again(n + 1)), LADDER[Math.min(n, 3)]); };
export async function initShop() {
  milestone('first', SHOP.earn.first); const sp = store(); if (!sp) return;
  try { if (sp.addListener) sp.addListener('transaction', tx => { if (!tx || !ALL.includes(tx.productId)) return; if (tx.revokedAt) return revoke(tx.productId); grant(tx.productId, tx); if (isGem(tx.productId)) finish(sp, tx); }); } catch (e) { /* 켤 때 latest 가 따라잡는다 */ }
  await rights(); if (canConsume(sp)) { try { const r = await sp.unfinished({ ids: SHOP.gems.map(g => g.id) }); for (const tx of (r && r.txs) || []) { grant(tx.productId, tx); finish(sp, tx); } } catch (e) { /* 다음 부팅에 다시 */ } }
  const miss = await prices(sp); if (miss.length) track('iap_fail', { why: 'no_price', step: 'product', n: miss.length, of: ALL.length, reason: miss.join(',').slice(0, 90) }); again(0);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); }); addEventListener('online', () => { refresh(); });
}
// → purchased | cancelled | pending | failed | unavailable
export async function buy(id, place) {
  const sp = store(); if (sp && !busy && !price[id] && last[id]) { busy = true; await refresh(); busy = false; } const no = !sp ? 'no_store' : busy ? 'busy' : !price[id] ? 'no_price' : ''; if (no) { track('iap_fail', { product: id, place, why: no }); return no === 'busy' ? 'failed' : 'unavailable'; }
  busy = true; track('iap_start', { product: id, place }); let reason = '';
  try { const r = await sp.purchase(isGem(id) ? { id, consumable: true } : { id }), s = r && r.status; if (s === 'purchased') { grant(id, r.tx); if (isGem(id)) finish(sp, r.tx); track('iap_purchase', { product: id, place }); return s; } if (s === 'cancelled') { track('iap_cancel', { product: id, place }); return s; } if (s === 'pending') { track('iap_pending', { product: id, place }); return s; } reason = 'status:' + s; }
  catch (e) { reason = why(e); } finally { busy = false; }
  track('iap_fail', { product: id, place, why: 'purchase', reason }); return 'failed';
}
export async function restore() {
  const sp = store(); if (!sp) { track('iap_fail', { why: 'restore_no_store' }); return 'failed'; } const was = JSON.stringify(W.owned); try { await sp.sync(); await rights(); } catch (e) { track('iap_fail', { why: 'restore', reason: why(e) }); return 'failed'; }
  const ok = JSON.stringify(W.owned) !== was || premium() || !!W.owned.starter; track('iap_restore', { result: ok ? 'restored' : 'none' }); return ok ? 'restored' : 'none';
}
