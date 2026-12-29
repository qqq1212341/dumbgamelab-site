// 자랑하기: 결과를 그림 한 장(1080×1350)으로 그려 공유 창에 넘긴다. 공유 창이 없으면 내려받는다
import { toast } from './core.js';
import { posY } from './tactics.js';
import { called } from '../sim/draft.js';
export const HOME = 'dumbgamelab.com/play/soccer-boss';
export const linkOf = (d, z) => 'https://' + HOME + '/?c=' + d.seed + '&r=' + z.w + '.' + z.d + '.' + z.l;
const pic = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const COL = { W: '#3f8f4a', D: '#c99a08', L: '#c8402f' };
export async function cardCanvas(d, z, title) {
  const c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1350, x = c.getContext('2d'), fs = [...new Set(d.xi.map(p => p.f))], im = {}; const [bd] = await Promise.all([pic('assets/pitch.webp')].concat(fs.map(f => pic('assets/face_' + f + '.webp').then(i => { im[f] = i; }))));
  if (document.fonts) await Promise.all([document.fonts.load('700 40px PT'), document.fonts.load('400 40px PT'), document.fonts.load('400 40px BH')]);
  const INK = '#1d1a16', PAPER = '#fffaee', win = !z.l; x.fillStyle = '#f1e6cd'; x.fillRect(0, 0, W, H);   // shape-ok: 종이 바탕
  const T = (t, px, py, s, col, al, f) => { x.font = (f || '700') + ' ' + s + 'px ' + (f === '400' ? 'BH,PT' : 'PT,sans-serif'); x.fillStyle = col; x.textAlign = al || 'left'; x.fillText(t, px, py); };
  const box = (bx, by, bw, bh, col) => { x.fillStyle = INK; x.fillRect(bx - 5, by - 5, bw + 10, bh + 10); x.fillStyle = col; x.fillRect(bx, by, bw, bh); };   // shape-ok: 먹선 두른 스티커 칸
  box(45, 45, 990, 200, win ? '#ecb636' : '#22365e'); const hc = win ? INK : PAPER; T('무패 도전 · ' + title, 75, 98, 32, hc); T(z.g, 75, 205, 84, hc, 'left', '400'); T(z.w + '승 ' + z.d + '무 ' + z.l + '패', 1005, 135, 58, hc, 'right', '400'); T(z.rk + '위 · 승점 ' + z.pts, 1005, 205, 38, hc, 'right'); // shape-ok: 결과 글자가 앉는 판
  const bx = 45, by = 275, bw = 990, bh = 760; box(bx, by, bw, bh, '#1f5a3c'); x.drawImage(bd, 0, 0, bd.width, bd.height, bx, by, bw, bh); // shape-ok: 경기장 그림 테두리
  d.xi.forEach((p, i) => { const s = d.sl[i], cx = bx + bw * Math.max(.1, Math.min(.9, s[1])), cy = by + bh * posY[s[0]] / 100, n = p.f === 'mix' || p.f === 'staff' ? 24 : 48, f = p.fi % n, g = im[p.f], q = g.width / 8, cl = d.S.C[p.c]; box(cx - 46, cy - 62, 92, 92, cl ? cl.a : '#b9a98a'); x.drawImage(g, f % 8 * q, Math.floor(f / 8) * q, q, q, cx - 46, cy - 62, 92, 92); const gl = d.run.st[i][0], t = called(d, p) + (gl ? ' ' + gl + '골' : ''); x.font = '700 25px PT,sans-serif'; const w = x.measureText(t).width + 20; box(cx - w / 2, cy + 32, w, 32, PAPER); T(t, cx, cy + 57, 25, INK, 'center'); }); // shape-ok: 선수 얼굴 스티커 테두리
  const w = 990 / 19; d.run.log.forEach((e, i) => { x.fillStyle = COL[e.w]; x.fillRect(45 + i % 19 * w + 2, 1065 + Math.floor(i / 19) * 54, w - 4, 48); T({ W: '승', D: '무', L: '패' }[e.w], 45 + i % 19 * w + w / 2, 1099 + Math.floor(i / 19) * 54, 27, '#ffffff', 'center'); });   // shape-ok: 경기 결과 칸
  const fitT = (t, y, col) => { let q = 36; do { x.font = '700 ' + q + 'px PT,sans-serif'; } while (x.measureText(t).width > 990 && --q > 20); T(t, 45, y, q, col); };
  fitT(z.bad ? z.bad.n + '번째 경기, ' + called(d, z.bad.p) + ' 때문에 무패가 깨졌다: ' + z.bad.why : '최다 득점 ' + called(d, z.top[0]) + ' ' + z.top[1] + '골 · 최다 도움 ' + called(d, z.ast[0]) + ' ' + z.ast[1] + '개', 1232, z.bad ? '#b23a22' : INK);
  T('경질 직전', 45, 1306, 44, INK, 'left', '400'); T(HOME, 1035, 1304, 30, '#776b59', 'right'); return c;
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
