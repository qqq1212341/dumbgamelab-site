// 게임 세계: 구단·선수·코칭 스태프를 만들고, 저장되는 상태 S 에서 자주 찾는 것들을 준다.
// S 는 JSON 으로 통째로 저장된다. S.P = 선수(번호 = 자리), S.C = 구단, S.FX = 이번 시즌 경기.
import { LEAGUES, NATIONS, natName } from '../data/clubs.js';
import { MIX, nameBank, faceGroup } from '../data/names.js';
import { CREST } from '../data/crestcolors.js';
import { FORMS, STYLES, TAC0, POS } from '../data/football.js';
import { maker, clamp } from './rng.js';
import { newPlayer, wageFor, nice, age, rateAt, dayOf, caOf, stat0 } from './player.js';
export const START = dayOf(2026, 7, 1);
const GUEST = [['JP','도쿄 네온|78|#1d3f8f|#e8b030'],['JP','오사카 핑크스|76|#d84a86|#1b2a5c'],['JP','사이타마 다이아|77|#c8202f|#111111'],['SA','리야드 팰컨|80|#2050b0|#ffffff'],['SA','제다 타이거|79|#f0c020|#111111'],['CN','상하이 하버|68|#b81f2e|#ffffff'],['CN','베이징 가드|66|#1f7a3f|#ffffff'],['AU','시드니 하버 블루|64|#6bb3e6|#12264f'],['QA','도하 울브스|70|#101010|#ffffff'],['IR','테헤란 레드|69|#c02030|#ffffff'],['UZ','타슈켄트 코튼|65|#1a4fa0|#f0c838'],['TH','방콕 라이트닝|60|#2a3c90|#f0f0f0']];
export const SHAPE = [0,0,0, 1,1, 2,2,2,2, 3,3, 5,5, 8,8,8,8, 11,11, -1,-1, -2,-2, 13,13,13];
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const dist = (a, b) => { let s = 0; for (let i = 0; i < 3; i++) s += (a[i] - b[i]) * (a[i] - b[i]); return s; };
export const caBase = rep => 2.02 * rep - 28;
export const budgetFor = rep => nice(Math.max(60000, 9000 * Math.exp(rep * .1)));          // 이적 예산: 평판 93 → 약 1억
export const club = (S, id) => S.C[id];
export const pl = (S, id) => S.P[id];
export const squad = (S, c) => { const o = []; for (const id of S.C[c].pl) if (S.P[id]) o.push(S.P[id]); return o; };
export const my = S => S.me.club >= 0 ? S.C[S.me.club] : null;
export const league = (S, id) => S.L.find(l => l.id === id);
export const wages = (S, c) => { let s = 0; for (const p of squad(S, c)) s += p.ln && p.ln.to === c ? p.w * p.ln.sh : p.w; return Math.round(s); };
export const level = (S, c) => { const v = squad(S, c).map(p => p.ca).sort((a, b) => b - a).slice(0, 16); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : 60; };
export const short = n => { const w = n.split(' '); return w.length > 1 ? w.map(x => x[0]).join('').slice(0, 3) : n.slice(0, 2); };
export function person(r, nat) { const [f, l] = nameBank(nat); const n = [r.pick(f), r.pick(l)]; return { n, nat, f: 'staff', fi: r.int(0, 23) }; }
const SKILL = ['수석 코치', '코치', '스카우트', '물리치료사'];
export const STAFFROLE = SKILL;
export function newStaff(r, id, kind, rep, nat) {
  const lv = clamp(Math.round(r.g(rep / 6.4 + 1, 2.4)), 1, 20), v = () => clamp(Math.round(r.g(lv, 2)), 1, 20), q = person(r, nat);
  return { id, k: kind, ...q, age: r.int(31, 64), a: [v(), v(), v(), v(), v()], lv, w: nice(180 * Math.exp(lv * .2)), ex: 0, c: -1 };
}
// 코칭 능력 이름: 종류마다 다섯 칸
export const STAFFA = [['전술','선수 다루기','공격 지도','수비 지도','판단력'],['공격 지도','수비 지도','골키퍼 지도','체력 지도','유망주 지도'],['능력 판단','잠재력 판단','적응력','의욕','전술 지식'],['치료','부상 예방','체력 관리','의욕','판단력']];
export function fillClub(S, r, c, shape = SHAPE) {
  const mix = MIX[c.nat], base = caBase(c.rep), day = S.day; const seen = {};
  for (const q of shape) {
    const pos = q === -1 ? r.pick([7, 10, 10]) : q === -2 ? r.pick([9, 12, 12]) : q, k = seen[q] = (seen[q] || 0) + 1, need = q === 2 || q === 8 ? 2 : 1;
    let y = clamp(Math.round(r.g(25.5, 4)), 17, 36), ca = base + (k <= need ? 7 : k <= need * 2 ? -4 : -16) + r.g(0, 6), pa;
    if (k > need * 2) { y = r.int(17, 21); ca = base - 24 + r.g(0, 8); pa = Math.round(clamp(base + r.g(4, 13), ca + 5, 196)); }
    if (y < 21 && ca > base) ca -= 8; if (r() < .05) ca += 10;
    const nat = mix ? (r() < mix[1] ? mix[0] : r.pick(mix[2])) : (r() < .8 ? c.nat : 'BR');
    join(S, r, newPlayer(r, S.P.length, { nat, pos, ca: clamp(ca, 28, 194), age: y, day, pa }), c, r.int(1, 5));
  }
  numbers(S, c);
}
export function join(S, r, p, c, years, wage) {
  if (!S.P[p.id]) S.P[p.id] = p; p.c = c.id; p.w = wage || Math.round(wageFor(p, c.rep, S.day) * (.85 + r() * .3) / 10) * 10; p.ex = plus(seasonEnd(S.day), years - 1); if (!c.pl.includes(p.id)) c.pl.push(p.id); p.jn = S.day;
}
export const plus = (d, n) => dayOf(new Date(Date.UTC(2026, 6, 1) + d * 86400000).getUTCFullYear() + n, 6, 30);
export const seasonEnd = day => { const d = new Date(Date.UTC(2026, 6, 1) + day * 86400000), y = d.getUTCMonth() >= 6 ? d.getUTCFullYear() + 1 : d.getUTCFullYear(); return dayOf(y, 6, 30); };
export function numbers(S, c) {
  const want = [[1, 13, 31], [2, 22, 32], [4, 5, 3, 15, 25], [3, 21, 33], [2, 22], [6, 16, 26], [3, 21], [7, 17, 27], [8, 6, 14, 18, 24], [11, 19, 20], [7, 17, 27], [10, 20, 28], [11, 19, 29], [9, 18, 30, 23]];
  const used = new Set(), ps = squad(S, c.id).sort((a, b) => b.ca - a.ca); for (const p of ps) if (p.no && !used.has(p.no)) used.add(p.no); else p.no = 0;
  for (const p of ps) { if (p.no) continue; let n = want[p.m].find(x => !used.has(x)); if (!n) { n = 34; while (used.has(n)) n++; } p.no = n; used.add(n); }
}
function crests(S, r) {
  const groups = {}; for (const c of S.C) (groups[c.nat] = groups[c.nat] || []).push(c);
  const load = new Array(CREST.length).fill(0);
  for (const g of Object.values(groups)) { const used = new Set(); for (const c of g) { const a = hex(c.a), b = hex(c.b); let bi = 0, bs = 1e12; CREST.forEach((cs, i) => { if (used.has(i) && used.size < CREST.length) return; const s = Math.min(...cs.map(x => dist(x, a))) + .35 * Math.min(...cs.map(x => dist(x, b))) + load[i] * 1500; if (s < bs) { bs = s; bi = i; } }); used.add(bi); load[bi]++; c.cr = bi; } }
}
export function newWorld(o) {
  // o = {seed, club, name, nat, age, badge, past, style, mask, firstBudget, ffp, mode}
  const r = maker(o.seed || 1), day = START;
  const S = { v: 1, rng: 0, day, sn: 2026, me: { club: -1, n: o.name || '감독', nat: o.nat || 'KR', by: o.age || 38, face: o.face == null ? 0 : o.face, badge: o.badge || 0, past: o.past || 0, rep: 30, hist: [], tro: [], stat: { m: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, buy: 0, sell: 0 }, w: 0, ex: 0, since: day },
    opt: { mask: o.mask !== false, first: o.firstBudget !== false, ffp: !!o.ffp }, mode: o.mode || 'career', ch: null, P: [], C: [], L: [], FX: [], K: [], mail: [], mid: 1, nw: [], ST: [], bids: [], short: [], scout: { as: [], know: {} }, tr: {}, hist: { win: [], tm: [] }, fin: null, board: null, free: [], done: 0 };
  for (const L of LEAGUES) { S.L.push({ id: L.id, nat: L.nat, ko: L.ko, tier: L.tier, rep: L.rep, cl: L.clubs.map(c => c.id) }); for (const c of L.clubs) S.C[c.id] = mkClub(r, c, L.id); }
  for (const [nat, raw] of GUEST) { const [n, rep, a, b] = raw.split('|'), id = S.C.length; S.C[id] = mkClub(r, { id, n, rep: +rep, a, b, nat }, null); }
  if (o.my) { const c = S.C[o.club]; c.n = o.my.n; c.a = o.my.a; c.b = o.my.b; c.cap = o.my.st || c.cap; c.st = o.my.n + ' 스타디움'; if (o.my.rep) c.rep = o.my.rep; }
  crests(S, r); if (o.my && o.my.cr != null) S.C[o.club].cr = o.my.cr;
  for (const c of S.C) { fillClub(S, r, c); const w = wages(S, c.id); c.wb = nice(w * 1.12); c.tb = Math.round(budgetFor(c.rep) * (.6 + r() * .7)); c.bal = Math.round(c.tb * 1.6 + w * 12); }
  for (let i = 0; i < 180; i++) { const p = newPlayer(r, S.P.length, { nat: r.pick(['KR', 'EN', 'ES', 'BR', 'FR', 'IT', 'AR', 'NG', 'JP', 'DE']), pos: r.int(0, 13), ca: clamp(r.g(88, 18), 40, 135), age: r.int(21, 35), day }); S.P[p.id] = p; S.free.push(p.id); }
  for (const c of S.C) for (const [k, n] of [[0, 1], [1, 3], [2, 2], [3, 1]]) for (let i = 0; i < n; i++) { if (c.lg && c.id !== o.club && k) continue; const s = newStaff(r, S.ST.length, k, c.rep, c.nat); s.c = c.id; s.ex = seasonEnd(day) + 365 * r.int(0, 2); S.ST.push(s); }
  for (let i = 0; i < 70; i++) S.ST.push(newStaff(r, S.ST.length, i % 4, r.int(45, 92), r.pick(NATIONS.slice(0, 12))[0]));
  S.rng = r.state(); return S;
}
function mkClub(r, c, lg) {
  const cap = nice(Math.max(4000, 1500 * Math.exp((c.rep - 30) * .062)) * (.85 + r() * .3));
  const g = person(r, r() < .6 && nameBank(c.nat) ? c.nat : r.pick(['ES', 'IT', 'DE', 'PT', 'NL', 'AR', 'FR']));
  return { id: c.id, n: c.n, rep: c.rep, r0: c.rep, a: c.a, b: c.b, lg, nat: c.nat, cr: 0, pl: [], tb: 0, wb: 0, bal: 0, cap, st: c.n.split(' ')[0] + ' ' + r.pick(['스타디움', '파크', '아레나', '그라운드', '필드']), yr: r.int(1880, 1975), tf: clamp(Math.round(c.rep / 5 + r.g(0, 1.5)), 2, 20), yf: clamp(Math.round(c.rep / 5 + r.g(0, 2)), 2, 20), mg: { ...g, age: r.int(38, 64), st: r.int(0, 6), fm: r.pick([0, 0, 0, 1, 1, 1, 2, 2, 3, 4, 5, 7, 7, 8, 9, 10]) }, fo: [], tro: [] };
}
// ── 선발 ──────────────────────────────────────
export const out = (S, p) => (p.inj && p.inj.d > S.day) || (p.sus > 0);
export const canPlay = (S, p, c) => !out(S, p) && !(p.ln && p.ln.to !== c);
export function pickXI(S, cid, slots, o = {}) {                    // 자리마다 가장 알맞은 선수. 후보가 적은 자리부터 채운다
  const ps = squad(S, cid).filter(p => canPlay(S, p, cid) && !p.rs), rot = o.rot ? .55 : .2;
  const sc = slots.map(s => ps.map(p => rateAt(p, s[0]) * (1 - rot * (100 - p.cond) / 100) * (.97 + p.mor * .0075) + (p.st === 0 ? 1.5 : 0)));
  const xi = new Array(11).fill(null), used = new Set(), ord = slots.map((s, i) => i).sort((a, b) => sc[a].filter(x => x > 60).length - sc[b].filter(x => x > 60).length);
  for (const i of ord) { let bj = -1, bs = -1; for (let j = 0; j < ps.length; j++) if (!used.has(j) && sc[i][j] > bs) { bs = sc[i][j]; bj = j; } if (bj >= 0) { used.add(bj); xi[i] = ps[bj]; } }
  for (let n = 0, ok = true; ok && n < 4; n++) { ok = false; for (let i = 0; i < 11; i++) for (let k = i + 1; k < 11; k++) { if (!xi[i] || !xi[k]) continue; const a = ps.indexOf(xi[i]), b = ps.indexOf(xi[k]); if (sc[i][b] + sc[k][a] > sc[i][a] + sc[k][b] + .5) { const t = xi[i]; xi[i] = xi[k]; xi[k] = t; ok = true; } } }
  const rest = ps.filter((p, j) => !used.has(j)).sort((a, b) => b.ca - a.ca), bench = []; const gk = rest.find(p => p.m === 0); if (gk) bench.push(gk);
  const line = p => p.m <= 4 || p.m === 6 ? 0 : p.m <= 9 ? 1 : 2, cnt = [0, 0, 0]; for (const p of rest) { if (bench.length >= 9) break; if (p === gk || p.m === 0 || cnt[line(p)] >= 3) continue; cnt[line(p)]++; bench.push(p); }
  return { xi, bench };
}
export const slotsOf = f => FORMS[f].s.map(s => s.slice());
export const newTac = (f = 0) => ({ n: FORMS[f].n, f, sl: slotsOf(f), xi: new Array(11).fill(-1), be: [], t: { ...TAC0 }, sp: { pen: [], cor: [], fk: [] }, cap: [], arr: {} });
export function autoPick(S, T, rot) { const { xi, bench } = pickXI(S, S.me.club, T.sl, { rot }); T.xi = xi.map(p => p ? p.id : -1); T.be = bench.map(p => p.id); }
// 내 전술에서 못 뛰는 선수를 메운 실제 출전 명단
export function lineup(S, T) {
  const cid = S.me.club, ok = id => id >= 0 && S.P[id] && S.P[id].c === cid && canPlay(S, S.P[id], cid) && !S.P[id].rs || (S.P[id] && S.P[id].ln && S.P[id].ln.to === cid && !out(S, S.P[id])), used = new Set();
  const xi = T.xi.map(id => ok(id) && !used.has(id) ? (used.add(id), S.P[id]) : null); const be = T.be.filter(id => ok(id) && !used.has(id)).map(id => { used.add(id); return S.P[id]; });
  return { xi, be, miss: T.xi.filter(id => id >= 0 && !ok(id)).map(id => S.P[id]).filter(Boolean), hole: xi.filter(x => !x).length };
}
export const aiTac = c => { const st = STYLES[c.mg.st][2]; return { ...TAC0, ...st }; };
export function sideOf(S, cid, o = {}) {                            // AI 팀의 출전 명단
  const c = S.C[cid], sl = FORMS[c.mg.fm].s, { xi, bench } = pickXI(S, cid, sl, o), slot = [], ps = [];
  xi.forEach((p, i) => { if (p) { ps.push({ p, slot: sl[i] }); slot.push(i); } });
  return { id: cid, name: c.n, xi: ps, subs: bench, tac: aiTac(c), sp: {}, ai: true };
}
export const LINEKO = ['골키퍼', '수비수', '미드필더', '공격수'];
export { natName, POS, age, caOf, stat0, faceGroup };
