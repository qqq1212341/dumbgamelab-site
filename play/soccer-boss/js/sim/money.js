// 우리 구단 살림·받은 편지함·소식. 다른 규칙 파일이 함께 쓰는 맨 아래층.
import { nice, dateOf } from './player.js';
export const FCAT = { gate: ['입장 수입', 1], tv: ['중계권', 1], spon: ['후원', 1], prize: ['상금', 1], sell: ['선수 판매', 1], shop: ['상품 판매', 1], wage: ['선수 급여', -1], staff: ['스태프 급여', -1], buy: ['선수 영입', -1], bonus: ['계약금·수당', -1], run: ['경기장·시설', -1], scout: ['스카우트', -1], youth: ['유소년', -1] };
export function money(S, k, v) { if (S.me.club < 0 || !v) return; const c = S.C[S.me.club], F = S.fin || (S.fin = { yr: {}, mo: {}, last: {}, bal: [] }); v = Math.round(v); c.bal += FCAT[k][1] * v; F.yr[k] = (F.yr[k] || 0) + v; F.mo[k] = (F.mo[k] || 0) + v; }
export const inSum = o => Object.keys(o).reduce((s, k) => s + (FCAT[k][1] > 0 ? o[k] : 0), 0), exSum = o => Object.keys(o).reduce((s, k) => s + (FCAT[k][1] < 0 ? o[k] : 0), 0);
// 편지: t 갈래(match·transfer·player·board·staff·news·job), req 답해야 넘어감, act [[열쇠, 글]], ref 연결
export function mail(S, t, ti, b, o = {}) { const m = { id: S.mid++, d: S.day, t, ti, b, rd: 0, ...o }; S.mail.unshift(m); if (S.mail.length > 220) { const i = S.mail.map((x, j) => [x, j]).reverse().find(x => !x[0].req || x[0].dn); if (i) S.mail.splice(i[1], 1); } S._new = (S._new || 0) + 1; return m; }
export const news = (S, ti, ref) => { S.nw.unshift({ d: S.day, ti, ref }); if (S.nw.length > 120) S.nw.length = 120; };
export const eur = v => { const s = v < 0 ? '-' : ''; v = Math.abs(Math.round(v)); if (v >= 1e8) return s + '€' + (v / 1e8).toFixed(v >= 1e9 ? 0 : 1).replace(/\.0$/, '') + '억'; if (v >= 1e4) return s + '€' + Math.round(v / 1e4).toLocaleString('en-US') + '만'; return s + '€' + v.toLocaleString('en-US'); };
export const MON = d => dateOf(d).getUTCMonth() + 1;
export const dstr = d => { const x = dateOf(d); return (x.getUTCMonth() + 1) + '월 ' + x.getUTCDate() + '일'; };
export const dfull = d => { const x = dateOf(d); return x.getUTCFullYear() + '년 ' + dstr(d); };
export const dow = d => '일월화수목금토'[dateOf(d).getUTCDay()];
// 받침에 맞는 조사
export const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1); if (c < 0xac00 || c > 0xd7a3) return w + (/[013678lmnrLMNR]$/.test(w) ? a : b); const f = (c - 0xac00) % 28; return w + (a === '으로' ? (f && f !== 8 ? a : b) : f ? a : b); };
export { nice };
