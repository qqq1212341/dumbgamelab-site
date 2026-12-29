// 스토어 리뷰 요청(@capacitor-community/in-app-review). 이긴 직후·무패 우승 직후에만. 한 해 세 번, 사이 14일, 오류 난 회차는 건너뛴다. 보상과 묶지 않는다.
import { track } from './track.js';
const KEY = 'sb.review', YEAR = 365 * 864e5, GAP = 14 * 864e5; let bad = false; addEventListener('error', () => { bad = true; }); addEventListener('unhandledrejection', () => { bad = true; });
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
const plugin = () => { try { return window.Capacitor.isNativePlatform() ? window.Capacitor.Plugins.InAppReview : null; } catch (e) { return null; } };
export function askReview(trigger) {
  const ip = plugin(), now = Date.now(), at = read().filter(t => now - t < YEAR); if (!ip || bad || ['onestore', 'galaxy'].includes(window.__DGL_STORE__ || '') || at.length >= 3 || at.length && now - Math.max(...at) < GAP) return;
  setTimeout(async () => { if (bad || document.hidden) return; try { localStorage.setItem(KEY, JSON.stringify(at.concat(now))); } catch (e) { /* 저장 불가 */ } let ok = false; try { await ip.requestReview(); ok = true; } catch (e) { /* 실패도 센다 */ } track('review_native', { trigger, n: at.length + 1, result: ok ? 'ok' : 'fail' }); }, 2200);
}
