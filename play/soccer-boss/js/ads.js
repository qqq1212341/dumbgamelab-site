// 광고 자리. 화면은 adReady·rewarded·between 만 부른다. 앱 = AdMob(@capacitor-community/admob), 웹 포털 = window.__DGL_PORTAL.ads, 사이트·로컬 = 없음(단추가 숨는다).
// 미리 받아 두고(실패하면 10·20·40·60초 뒤 다시, 광고 도메인이 막힌 통신망이면 5분마다), 프리미엄은 전면 없이 보상을 바로 받는다.
import { SHOP } from './config-shop.js';
import { W, saveW, premium, today, earn } from './shop.js';
import { track } from './track.js';
import { toast } from './ui/core.js';
const DEAD = /JavascriptEngine/i, AGE = 55 * 60e3, code = e => String((e && (e.code != null ? e.code : e.message)) || 'unknown').slice(0, 40), wait = (n, c) => DEAD.test(c) && n >= 3 ? 300e3 : [10e3, 20e3, 40e3, 60e3][Math.min(n - 1, 3)];
const sleep = (ms, v) => new Promise(r => setTimeout(() => r(v), ms)); let native, busy = false;
function admob() {
  if (native !== undefined) return native; native = null; let C, sdk, u;
  try { C = window.Capacitor; sdk = C && C.isNativePlatform() && C.Plugins && C.Plugins.AdMob; u = sdk && SHOP.admob[C.getPlatform()]; } catch (e) { return null; } if (!u) return null;
  let up = null; const init = () => up || (up = sdk.initialize().then(() => true, e => { up = null; track('ad_load_fail', { format: 'init', code: code(e) }); return false; }));
  const slot = (format, prep) => { const s = { at: 0, n: 0, job: null, t: null }; s.fresh = () => s.at > 0 && Date.now() - s.at < AGE; s.load = () => { if (s.fresh()) return Promise.resolve(true); if (s.job) return s.job; clearTimeout(s.t); s.job = init().then(ok => ok ? prep() : Promise.reject(new Error('init'))).then(() => { s.at = Date.now(); s.n = 0; s.job = null; return true; }, e => { s.at = 0; s.n++; s.job = null; const c = code(e); if (s.n <= 3) track('ad_load_fail', { format, tries: s.n, code: c }); s.t = setTimeout(s.load, wait(s.n, c)); return false; }); return s.job; }; return s; };
  const R = slot('rewarded', () => sdk.prepareRewardVideoAd({ adId: u.rewarded, npa: true })), I = slot('interstitial', () => sdk.prepareInterstitial({ adId: u.interstitial, npa: true })), warm = () => { R.load(); if (!premium()) I.load(); };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) warm(); }); setTimeout(warm, 1500);
  native = {
    why: '', isRewardedReady: () => R.fresh() || R.n === 0,
    async showRewarded() {
      native.why = 'load'; if (!await Promise.race([R.load(), sleep(12e3, false)])) return false; R.at = 0; native.why = 'closed'; let got = false; const hs = [];
      await new Promise(end => { const win = () => { got = true; end(); }, miss = () => { native.why = 'load'; end(); }, on = (ev, f) => { try { hs.push(sdk.addListener(ev, f)); } catch (e) { /* 약속으로도 풀린다 */ } };
        on('onRewardedVideoAdReward', win); on('onRewardedVideoAdDismissed', () => setTimeout(end, 1000)); on('onRewardedVideoAdFailedToShow', miss); Promise.resolve().then(() => sdk.showRewardVideoAd()).then(win, miss); });
      hs.forEach(h => Promise.resolve(h).then(x => x && x.remove && x.remove()).catch(() => {})); R.load(); return got;
    },
    async showInterstitial() { if (!I.fresh() && I.n >= 3 || !await Promise.race([I.load(), sleep(2500, false)])) return false; I.at = 0; try { await sdk.showInterstitial(); return true; } catch (e) { return false; } finally { I.load(); } }
  }; return native;
}
const portal = () => (window.__DGL_PORTAL && window.__DGL_PORTAL.ads) || window.DGL_ADS || admob();
const hush = v => { if (window.DGL_PAUSE) window.DGL_PAUSE.set('ad', v); };
export const adReady = () => { if (premium()) return true; const a = portal(); return !!a && (a.isRewardedReady ? a.isRewardedReady() : true); };
export async function rewarded(place) {
  if (premium()) { track('ad_rewarded_skip', { place, why: 'premium' }); return true; } const a = portal(); if (!a || busy) return false;
  busy = true; track('ad_rewarded_request', { place }); hush(true); const t = setTimeout(() => toast('광고를 여는 중입니다.'), 400); let ok = false; try { ok = !!await a.showRewarded(place); } catch (e) { /* 보상 없음 */ } clearTimeout(t); hush(false); busy = false;
  track(ok ? 'ad_rewarded_done' : 'ad_rewarded_fail', ok ? { place } : { place, why: a.why || '' }); if (!ok) toast(a.why === 'closed' ? '광고를 끝까지 봐야 받을 수 있습니다.' : '지금은 볼 수 있는 광고가 없습니다. 잠시 뒤 다시 눌러 주세요.'); return ok;
}
// 경기나 도전을 끝내고 떠날 때. 첫 번은 세기만 한다
export async function between(place) {
  W.plays++; W.since++; saveW(); const a = portal(); if (premium() || !a || busy || W.plays <= 1 || W.since < SHOP.every) return false; const due = W.since; W.since = 0; busy = true; track('ad_interstitial_request', { place }); hush(true); let ok = false; try { ok = !!await a.showInterstitial(place); } catch (e) { /* 다음에 */ } hush(false); busy = false; if (!ok) W.since = due; saveW(); return ok;
}
export const adGemsLeft = () => { const d = today(); if (W.ad.d !== d) W.ad = { d, n: 0 }; return Math.max(0, SHOP.earn.adPerDay - W.ad.n); };
export async function adGems() { if (!adGemsLeft() || !await rewarded('gems')) return false; W.ad.n++; earn(SHOP.earn.ad, 'ad'); return true; }
export const initAds = () => { portal(); };
