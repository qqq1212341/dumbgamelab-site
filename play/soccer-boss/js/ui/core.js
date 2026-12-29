// 화면 틀: 화면 등록부·이동·창·알림과, 어디서나 쓰는 작은 조각(문장·얼굴·국기·능력치 칸·별).
import { natIdx } from '../data/clubs.js';
import { dateOf, listName } from '../sim/player.js';
import { my } from '../sim/world.js';
import { todayFx } from '../sim/day.js';
import { dow } from '../sim/money.js';
export const G = { S: null, stack: [], ui: {}, busy: 0 };
export const $ = q => document.querySelector(q);
export const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pc = (i, n) => n > 1 ? (i / (n - 1) * 100).toFixed(3) + '%' : '0';
export const ic = k => '<i class="i i-' + k + '"></i>';
export const crest = (c, cls = '') => c ? '<i class="cr ' + cls + '" style="background-position:' + pc(c.cr % 12, 12) + ' ' + pc(Math.floor(c.cr / 12), 12) + '"></i>' : '<i class="cr ' + cls + '" style="background:none"></i>';
export const flag = nat => { const i = natIdx(nat); return '<i class="fl" style="background-position:' + pc(i % 8, 8) + ' ' + pc(Math.floor(i / 8), 6) + '"></i>'; };
export const face = (p, cls = '', st = '') => { const n = p.f === 'staff' || p.f === 'mix' ? 24 : 48, rows = n / 8, i = p.fi % n; return '<i class="fc ' + cls + '" style="background-image:url(assets/face_' + p.f + '.webp);background-position:' + pc(i % 8, 8) + ' ' + pc(Math.floor(i / 8), rows) + ';' + st + '"></i>'; };
export const att = (v, known = 100) => known >= 60 ? '<span class="at ' + (v >= 15 ? 'h' : v <= 9 ? 'l' : '') + '">' + v + '</span>' : known >= 25 ? '<span class="at ' + (v >= 15 ? 'h' : v <= 9 ? 'l' : '') + '" style="font-size:1.4rem">' + Math.max(1, v - 2) + '-' + Math.min(20, v + 2) + '</span>' : '<span class="at q">?</span>';
export const star = v => { let o = ''; for (let i = 1; i <= 5; i++) o += v >= i ? ic('star') : v >= i - .5 ? ic('half') : '<i class="i i-star o"></i>'; return '<span class="st">' + o + '</span>'; };
export const form = (a, n = 5) => '<span class="wdl">' + a.slice(-n).reverse().map(x => '<i class="' + x + '">' + ({ W: '승', D: '무', L: '패' }[x]) + '</i>').join('') + '</span>';
export const bar = (v, col) => '<span class="bar"><i style="width:' + Math.max(0, Math.min(100, v)) + '%' + (col ? ';background:' + col : '') + '"></i></span>';
export const heat = v => v >= 70 ? '#3fbf45' : v >= 45 ? '#d6b126' : v >= 25 ? '#f0920f' : '#ef4246';
export const btn = (a, t, cls = '', dis) => '<button class="bt ' + cls + '" data-a="' + a + '"' + (dis ? ' disabled' : '') + '>' + t + '</button>';
export const tabs = (list, cur, a) => '<div class="tab">' + list.map((t, i) => '<button class="' + (i === cur ? 'on' : '') + '" data-a="' + a + ':' + i + '">' + t + '</button>').join('') + '</div>';
export const kv = (k, v) => '<div class="kv"><span>' + k + '</span><b>' + v + '</b></div>';
export const empty = t => '<div class="em">' + t + '</div>';
export const ord = n => n + '위';
export const lum = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return (v[0] * .3 + v[1] * .59 + v[2] * .11) / 255; };
export const ink = c => lum(c) > .6 ? '#10182c' : '#fff';
// 선수 한 줄 이름(상태 표시 붙임)
export const nameOf = p => esc(listName(p));
export function marks(S, p) {
  const o = [], me = p.c === S.me.club; if (p.inj) o.push(['부상', 'r']); if (p.sus) o.push(['정지', 'r']); if (p.ln) o.push([p.ln.to === S.me.club ? '임대생' : '임대', 'b']); if (p.lst) o.push(['명단', 'y']); if (p.un) o.push(['불만', 'r']); if (p.pre) o.push(['이적 예정', 'b']); if (S.bids.some(b => b.p === p.id && (b.st === 'ask' || b.st === 'wait' || b.st === 'counter' || b.st === 'talk'))) o.push(['제안', 'g']); if (me && !p.ln && p.ex - S.day < 183) o.push(['계약', 'y']); if (!me && S.short.includes(p.id)) o.push(['관심', 'b']); return o.slice(0, 2).map(x => '<span class="tg ' + x[1] + '">' + x[0] + '</span>').join('');
}
// ── 화면 등록·이동 ─────────────────────────────
export const SC = {};                                               // 이름 → { g, t(S,p), s, v(S,p), f(S,p), a:{} , after }
export const GROUPS = { mail: ['mail'], home: ['home', 'fixtures', 'news'], club: ['squad', 'tactics', 'training', 'report', 'dynamics', 'medical', 'reserves', 'finance', 'board', 'staff'], me: ['manager', 'jobs'], world: ['league', 'cups', 'results', 'leaders', 'moves', 'history'], search: ['search', 'shortlist', 'scouts', 'bids', 'clubs'] };
export const reg = (n, o) => { SC[n] = o; };
export const top = () => G.stack[G.stack.length - 1];
export function go(n, p = {}, rep) { const t = { n, p }; if (rep) G.stack[G.stack.length - 1] = t; else { const c = top(); if (!(c && c.n === n && JSON.stringify(c.p) === JSON.stringify(p))) G.stack.push(t); if (G.stack.length > 30) G.stack.shift(); } close(); draw(); }
export function back() { if (layer().children.length) return close(); if (SC[top().n].bk && SC[top().n].bk()) return; if (G.stack.length > 1) { G.stack.pop(); draw(); } else if (G.S && top().n !== 'home') { G.stack = [{ n: G.S.me.club >= 0 ? 'home' : 'mail', p: {} }]; draw(); } else if (G.S && top().n === 'home') emit('menu'); }
const layer = () => $('#lay');
export function draw(keep) {
  const S = G.S, c = top(); if (!c) return; const s = SC[c.n], pos = keep !== 0 ? [...document.querySelectorAll('#ui .sc')].map(e => e.scrollTop) : [], same = G.last === c.n + JSON.stringify(c.p.id == null ? '' : c.p.id); G.last = c.n + JSON.stringify(c.p.id == null ? '' : c.p.id);
  $('#ui').innerHTML = s.full ? s.v(S, c.p) : shell(S, c, s); if (same) document.querySelectorAll('#ui .sc').forEach((e, i) => { e.scrollTop = pos[i] || 0; }); if (s.after) s.after(S, c.p);
}
const unread = S => S.mail.filter(m => !m.rd).length;
function shell(S, c, s) {
  const M = my(S), g = grp(s, S, c.p), un = unread(S), gs = (GROUPS[g] || []).filter(n => !SC[n].h || !SC[n].h(S)), idx = gs.indexOf(c.n), d = dateOf(S.day), must = S.mail.some(m => m.req && !m.dn), f = todayFx(S);
  const nv = (k, h, cls = '') => '<button class="nv ' + cls + (g === k ? ' on' : '') + '" data-a="nav:' + k + '" aria-label="' + { mail: '받은 편지함', home: '홈', club: '구단', me: '감독', world: '세계', search: '검색' }[k] + '"><span>' + h + '</span>' + (k === 'mail' && un ? '<em>' + (un > 99 ? 99 : un) + '</em>' : '') + '</button>';
  const foot = s.f ? s.f(S, c.p) : null, dots = s.dots ? s.dots(S, c.p) : [gs.length, idx], cr = s.cr ? s.cr(S, c.p) : M;
  return '<nav class="rail"' + (M ? ' style="--cc:' + M.a + '"' : '') + '><button class="bk" data-a="back" aria-label="뒤로">' + ic('back') + '</button>' + nv('mail', ic('mail')) + (M ? nv('home', ic('home')) + nv('club', crest(M, 'x'), 'cb') : '') + nv('me', ic('user')) + nv('world', ic('world')) + nv('search', ic('search')) + '</nav><div class="main"><header class="hd">' + crest(cr) + (s.ud ? '<div class="ud"><button data-a="ud:-1" aria-label="이전 선수">' + ic('up') + '</button><button data-a="ud:1" aria-label="다음 선수">' + ic('down') + '</button></div>' : '') + '<div class="tt"><b>' + s.t(S, c.p) + '</b><div><span>' + (s.s ? s.s(S, c.p) : '') + '</span>' + (dots[0] > 1 ? '<span class="dots" data-a="pages">' + Array.from({ length: dots[0] }, (_, i) => '<i class="' + (i === dots[1] ? 'on' : '') + '"></i>').join('') + '</span>' : '') + '</div></div><button class="sq info" data-a="info" aria-label="도움말">' + ic('info') + '</button><button class="sq" data-a="menu" aria-label="메뉴">' + ic('menu') + '</button><div class="date"><span>' + dow(S.day) + '요일</span><b>' + (d.getUTCMonth() + 1) + '월 ' + d.getUTCDate() + '일</b><span>' + d.getUTCFullYear() + '</span></div><button class="go' + (must ? ' must' : '') + '" data-a="cont">' + (must ? '응답 필요' : f ? '경기 시작' : '계속') + '</button></header><div class="bd">' + s.v(S, c.p) + '</div>' + (foot ? '<footer class="ft">' + foot.map(x => '<button data-a="' + x[0] + '" class="' + (x[2] || '') + '"' + (x[3] ? ' disabled' : '') + '>' + x[1] + '</button>').join('') + '</footer>' : '') + '</div>';
}
const grp = (s, S, p) => typeof s.g === 'function' ? s.g(S, p) : s.g;
export function page(d) { const s = SC[top().n]; if (s.turn) return s.turn(d); const gs = (GROUPS[s.g] || []).filter(n => !SC[n].h || !SC[n].h(G.S)), i = gs.indexOf(top().n); if (i < 0) return; go(gs[(i + d + gs.length) % gs.length], {}, 1); }
// ── 창 ───────────────────────────────────────
export function dlg(title, body, act = '', cls = 'md', o = {}) { layer().innerHTML = '<div class="shade" data-shade="' + (o.lock ? 0 : 1) + '"><section class="dlg ' + cls + '" role="dialog" aria-modal="true"><div class="bh"><span>' + title + '</span>' + (o.lock ? '' : '<button class="x" data-a="close" aria-label="닫기">' + ic('close') + '</button>') + '</div><div class="in">' + body + '</div>' + (act ? '<div class="act">' + act + '</div>' : '') + '</section></div>'; }
export const close = () => { if (layer()) layer().innerHTML = ''; };
export const menu = (title, items) => dlg(title, '<div class="pop">' + items.map(x => '<button class="bt ' + (x[2] || '') + '" data-a="' + x[0] + '"' + (x[3] ? ' disabled' : '') + '>' + x[1] + '</button>').join('') + '</div>');
let tt; export function toast(t) { const o = $('.toast'); if (o) o.remove(); $('#app').insertAdjacentHTML('beforeend', '<div class="toast">' + esc(t) + '</div>'); clearTimeout(tt); tt = setTimeout(() => { const e = $('.toast'); if (e) e.remove(); }, 2600); }
export const ACT = {};                                              // 어느 화면에서나 먹는 동작
export function emit(k, v, el) { const s = top() && SC[top().n]; const f = (s && s.a && s.a[k]) || ACT[k]; if (f) f(v, el); }
