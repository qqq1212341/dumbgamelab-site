// 복귀 알림(기기 안에서만 · 서버 없음). 앱이 내려갈 때 두 건을 걸고 올라오면 지운다. 허락은 이긴 직후나 도전을 끝낸 직후에 한 번만 묻는다.
import { G } from './ui/core.js';
import { track } from './track.js';
import { nextFx } from './sim/day.js';
import { dstr } from './sim/money.js';
const KEY = 'sb.notify', IDS = [5301, 5302], CH = 'soccerboss';
const LocalNotifications = (() => { try { return window.Capacitor.isNativePlatform() && window.Capacitor.Plugins.LocalNotifications || null; } catch (e) { return null; } })();
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, write = x => { try { localStorage.setItem(KEY, JSON.stringify(x)); } catch (e) { /* 저장 불가 */ } };
const granted = async () => { try { return (await LocalNotifications.checkPermissions()).display === 'granted'; } catch (e) { return false; } };
const cancel = () => LocalNotifications.cancel({ notifications: IDS.map(id => ({ id })) }).catch(() => {});
export const noteDraft = z => write(Object.assign(read(), { best: Math.max(read().best || 0, z.w), last: z.w + '승 ' + z.d + '무 ' + z.l + '패' }));
/** @push-personal 내 구단의 다음 상대와 지난 도전 성적이 든 글 */
export function lines(S, m) {
  const f = S && !S.demo && S.me.club >= 0 ? nextFx(S) : null, foe = f && S.C[f.h === S.me.club ? f.a : f.h], out = [];
  if (foe) out.push(S.C[S.me.club].n + '의 다음 경기는 ' + dstr(f.d) + ' ' + foe.n + '전입니다. 선발 명단이 아직 비어 있습니다.');
  if (m.last) out.push('지난 도전은 ' + m.last + '. 무패까지 ' + (m.last.split(' ')[2] === '0패' ? '이미 한 번 갔습니다.' : '남은 건 ' + m.last.split(' ')[2] + '입니다.'));
  return out;
}
async function plan() {
  if (!await granted()) return; const at = (d, h) => { const t = new Date(); t.setDate(t.getDate() + d); t.setHours(h, 0, 0, 0); return t; }, L = lines(G.S, read()).slice(0, 2); if (!L.length) return;
  try { await cancel(); await LocalNotifications.schedule({ notifications: L.map((body, i) => ({ id: IDS[i], title: '경질 직전', body, channelId: CH, schedule: { at: at(i ? 3 : 1, 19) } })) }); } catch (e) { /* 다음에 */ }
}
/** @notify-ask win|draft_done — 첫 승리나 도전을 끝낸 직후 한 번 */
export async function askNotify(why) {
  if (!LocalNotifications || read().asked || await granted()) return; write(Object.assign(read(), { asked: 1 })); let r = 'deny'; try { r = (await LocalNotifications.requestPermissions()).display; } catch (e) { r = 'fail'; } track('notify_permission', { why, result: r });
}
export function initNotify() {
  if (!LocalNotifications) return; cancel(); try { LocalNotifications.createChannel({ id: CH, name: '경기 알림', importance: 3 }).catch(() => {}); LocalNotifications.addListener('localNotificationActionPerformed', () => track('notify_open', {})); } catch (e) { /* 아이폰은 채널이 없다 */ }
  document.addEventListener('visibilitychange', () => { if (document.hidden) plan(); else cancel(); });
}
