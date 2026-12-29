// 자랑하기: 결과를 그림 한 장(1080×1080)으로 그려 공유 창에 넘긴다. 공유 창이 없으면 내려받는다
import { toast } from './core.js';
import { posY } from './tactics.js';
import { called } from '../sim/draft.js';
export const HOME = 'dumbgamelab.com/play/soccer-boss';
export const linkOf = (d, z) => 'https://' + HOME + '/?c=' + d.seed + '&r=' + z.w + '.' + z.d + '.' + z.l;
const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const COL = { W: '#3fbf45', D: '#d9a406', L: '#ef4246' };
export async function cardCanvas(d, z, title) {
  const c = document.createElement('canvas'), W = c.width = c.height = 1080, x = c.getContext('2d'), fs = [...new Set(d.xi.map(p => p.f))], im = {}; const [bg, bd] = await Promise.all([pic('assets/stadium.webp'), pic('assets/board.webp')].concat(fs.map(f => pic('assets/face_' + f + '.webp').then(i => { im[f] = i; }))));
  if (document.fonts) await Promise.all([document.fonts.load('700 40px PT'), document.fonts.load('400 40px PT')]);
  const k = Math.max(W / bg.width, W / bg.height); x.drawImage(bg, (W - bg.width * k) / 2, 0, bg.width * k, bg.height * k); x.fillStyle = 'rgba(5,9,24,.84)'; x.fillRect(0, 0, W, W);   // shape-ok: 배경 어둡게
  const T = (t, px, py, s, col, al, w) => { x.font = (w || 700) + ' ' + s + 'px PT,sans-serif'; x.fillStyle = col; x.textAlign = al || 'left'; x.fillText(t, px, py); };
  T('축구 감독 · 무패 도전', 60, 82, 34, '#9ba6bd'); T(title, 1020, 82, 34, '#9ba6bd', 'right'); T(z.g, 60, 178, 78, z.l ? '#ffffff' : '#f7e23b'); T(z.w + '승 ' + z.d + '무 ' + z.l + '패', 1020, 178, 78, '#ffffff', 'right');
  const bx = 60, by = 215, bw = 960, bh = 610; x.drawImage(bd, bx, by, bw, bh);
  d.xi.forEach((p, i) => { const s = d.sl[i], cx = bx + bw * Math.max(.09, Math.min(.91, s[1])), cy = by + bh * posY[s[0]] / 100, n = p.f === 'mix' ? 24 : 48, f = p.fi % n, g = im[p.f], q = g.width / 8; x.drawImage(g, f % 8 * q, Math.floor(f / 8) * q, q, q, cx - 34, cy - 50, 68, 68); x.lineWidth = 6; x.strokeStyle = 'rgba(0,20,10,.8)'; x.textAlign = 'center'; x.font = '700 24px PT,sans-serif'; const gl = d.run.st[i][0], t = called(d, p) + (gl ? ' ' + gl + '골' : ''); x.strokeText(t, cx, cy + 40); T(t, cx, cy + 40, 24, '#ffffff', 'center'); });
  const w = 960 / 19; d.run.log.forEach((e, i) => { x.fillStyle = COL[e.w]; x.fillRect(60 + i % 19 * w + 2, 846 + Math.floor(i / 19) * 52, w - 4, 46); T({ W: '승', D: '무', L: '패' }[e.w], 60 + i % 19 * w + w / 2, 846 + Math.floor(i / 19) * 52 + 33, 26, '#ffffff', 'center'); });   // shape-ok: 경기 결과 칸
  const fitT = (t, y, col) => { let q = 34; do { x.font = '700 ' + q + 'px PT,sans-serif'; } while (x.measureText(t).width > 960 && --q > 20); T(t, 60, y, q, col); };
  fitT(z.bad ? z.bad.n + '번째 경기, ' + called(d, z.bad.p) + ' 때문에 무패가 깨졌다: ' + z.bad.why : '최다 득점 ' + called(d, z.top[0]) + ' ' + z.top[1] + '골 · 최다 도움 ' + called(d, z.ast[0]) + ' ' + z.ast[1] + '개', 992, z.bad ? '#ff9a9c' : '#f7e23b');
  T(z.rk + '위 · 승점 ' + z.pts, 60, 1046, 34, '#ffffff'); T(HOME, 1020, 1046, 30, '#9ba6bd', 'right'); return c;
}
export async function shareCard(d, z, title) {
  let c; try { c = await cardCanvas(d, z, title); } catch (e) { return toast('그림을 만들지 못했습니다. 다시 눌러 주세요.'); }   // shape-ok: 구장·얼굴 그림을 합친 결과 카드
  const text = '무패 도전 ' + z.w + '승 ' + z.d + '무 ' + z.l + '패, ' + z.rk + '위. 같은 구단으로 넘어 보세요 ' + linkOf(d, z), C = window.Capacitor, P = C && C.isNativePlatform && C.isNativePlatform() ? C.Plugins : null;
  try {
    if (P && P.Share && P.Filesystem) { const f = await P.Filesystem.writeFile({ path: 'soccerboss-record.png', data: c.toDataURL('image/png').split(',')[1], directory: 'CACHE' }); await P.Share.share({ text, files: [f.uri] }); return; }
    const b = await new Promise(ok => c.toBlob(ok, 'image/png')), file = new File([b], 'soccerboss-record.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(await copy(linkOf(d, z)) ? '결과 그림을 저장하고 도전장 주소를 복사했습니다.' : '결과 그림을 저장했습니다.');
  } catch (e) { if (!/abort|cancel/i.test(String(e && (e.name + e.message)))) toast('공유하지 못했습니다. 다시 눌러 주세요.'); }
}

async function copy(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { /* 옛 브라우저는 아래 길로 */ }
  const a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;left:-99px;top:0'; document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } a.remove(); return ok;   // abs-ok: 복사용 숨은 칸
}
// 도전장: 같은 구단이 나오는 주소. 친구 이름은 주소에 넣지 않는다
export async function shareLink(d, z) {
  const url = linkOf(d, z), text = '무패 도전 ' + z.w + '승 ' + z.d + '무 ' + z.l + '패. 같은 구단으로 넘어 보세요', C = window.Capacitor, P = C && C.isNativePlatform && C.isNativePlatform() ? C.Plugins : null;
  try { if (P && P.Share) return await P.Share.share({ text, url }); if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) return await navigator.share({ text, url }); } catch (e) { if (/abort|cancel/i.test(String(e && (e.name + e.message)))) return; }
  toast(await copy(text + ' ' + url) ? '도전장 주소를 복사했습니다. 친구에게 붙여 넣으세요.' : '주소를 복사하지 못했습니다. ' + url);
}
