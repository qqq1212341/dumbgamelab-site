// 무패 도전: 구단을 뽑아 한 명씩 데려와 열한 명을 채우고, 스무 팀 리그 38경기를 치른다. 화면을 모르는 순수 규칙.
import { newWorld, pickXI, squad, slotsOf } from './world.js';
import { rateAt, prof, full, last } from './player.js';
import { maker } from './rng.js';
import { GW, AW } from './quick.js';
import { LINE } from '../data/football.js';
export const REROLL = 2, SHAPE = 1, CLUTCH = 3;
const SENS = 36;   // 전력 차가 골로 바뀌는 세기
const ATK = [0, .5, 1, 1.6], DEF = [1.6, 1.3, .8, .25];
const wavg = (xs, w) => { let a = 0, b = 0; for (const [v, pos] of xs) { const k = w[LINE(pos)]; a += v * k; b += k; } return a / b; };
export const show = v => Math.max(30, Math.min(99, Math.round(v * .4 + 21)));          // 1~200 능력 → 카드에 적는 평점
// 친구 이름: 뽑은 선수가 차례로 친구 이름을 단다. 누가 어느 자리에 서는지는 씨앗이 정한다
export const parseNames = t => [...new Set(String(t || '').split(/[\s,·/]+/).map(x => x.slice(0, 6)).filter(Boolean))].slice(0, 11);
export const called = (D, p) => D.nick[p.id] || last(p);
export const fullName = (D, p) => D.nick[p.id] || full(p);
export function newDraft(seed, names) {
  const S = newWorld({ seed, club: -1 }), T1 = new Set(S.L.filter(l => l.tier === 1).map(l => l.id));
  const pool = S.C.filter(c => T1.has(c.lg)).sort((a, b) => b.rep - a.rep || a.id - b.id).slice(0, 26).map(c => c.id);
  const D = { S, seed, pool, names: [], nick: {}, sl: slotsOf(SHAPE), xi: new Array(11).fill(null), from: {}, n: 0, re: REROLL, k: 0, club: -1, cand: [], run: null }; const r = maker(seed ^ 0x2545f491); D.names = (names || []).slice(0, 11); for (let i = D.names.length - 1; i > 0; i--) { const j = r.int(0, i), t = D.names[i]; D.names[i] = D.names[j]; D.names[j] = t; } roll(D); return D;
}
// 이 선수가 들어갈 수 있는 빈자리들(좋은 자리부터)
export const fits = (D, p) => D.sl.map((s, i) => i).filter(i => !D.xi[i] && (D.sl[i][0] === 0 ? p.m === 0 : p.m !== 0 && prof(p, D.sl[i][0]) >= 10)).sort((a, b) => rateAt(p, D.sl[b][0]) - rateAt(p, D.sl[a][0]));
// 같은 씨앗이면 몇 번째 뽑기에서 어느 구단이 나오는지가 누구에게나 같다
export function roll(D) {
  const r = maker((D.seed ^ 0x5bd1e995) + D.n * 7919 + D.k * 104729); for (let g = 0; g < 60; g++) {
    const c = r.pick(D.pool); if (c === D.club) continue; const ok = squad(D.S, c).filter(p => !D.xi.includes(p)).map(p => [p, fits(D, p)]).filter(x => x[1].length).map(([p, f]) => [p, rateAt(p, D.sl[f[0]][0])]).sort((a, b) => b[1] - a[1]).slice(0, 12);
    if (ok.length < 3) continue; const out = []; while (out.length < 5 && ok.length) { const x = r.wpick(ok, z => 1 / (3 + ok.indexOf(z))); out.push(x[0]); ok.splice(ok.indexOf(x), 1); }
    D.club = c; D.cand = out.sort((a, b) => rateAt(b, D.sl[fits(D, b)[0]][0]) - rateAt(a, D.sl[fits(D, a)[0]][0])); return;
  }
}
// 돈으로도 살 수 있는 뽑기라 확률을 적는다. 같은 확률 = 위 r.pick
export const rollOdds = D => { const n = D.pool.length - 1; return '이번 구단을 뺀 ' + n + '곳 가운데 한 곳이 같은 확률(각 ' + +(100 / n).toFixed(1) + '%)로 나옵니다. 빈자리에 맞는 선수가 세 명이 안 되는 구단은 빠집니다.'; };
export function reroll(D) { if (!D.re) return false; D.re--; D.k++; roll(D); return true; }
export function take(D, p, i) { if (!D.cand.includes(p) || !fits(D, p).includes(i)) return false; D.xi[i] = p; D.from[p.id] = D.club; if (D.names.length) D.nick[p.id] = D.names.shift(); D.n++; D.cand = []; if (D.n < 11) roll(D); return true; }
// 호흡: 같은 구단에서 온 짝 1점, 같은 나라 짝 0.5점, 12점까지
export function chem(D) { const a = D.xi.filter(Boolean); let v = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) v += (D.from[a[i].id] === D.from[a[j].id] ? 1 : 0) + (a[i].nat === a[j].nat ? .5 : 0); return Math.min(12, v); }
export const gain = (D, p) => { const a = D.xi.filter(Boolean); return a.reduce((v, q) => v + (D.from[q.id] === D.club ? 1 : 0) + (q.nat === p.nat ? .5 : 0), 0); };
export function power(D) { const xs = D.xi.map((p, i) => p && [rateAt(p, D.sl[i][0]), D.sl[i][0]]).filter(Boolean), c = chem(D); return xs.length ? { all: xs.reduce((s, x) => s + x[0], 0) / xs.length + c, atk: wavg(xs, ATK) + c, def: wavg(xs, DEF) + c } : { all: 0, atk: 0, def: 0 }; }
// ── 시즌 ──────────────────────────────────────
export function season(D) {
  const S = D.S, r = maker((D.seed ^ 0x9e3779b9) + D.xi.reduce((s, p) => (s * 31 + p.id) >>> 0, 7)), L = S.L.find(l => l.id === 'EN1').cl.slice().sort((a, b) => S.C[b].rep - S.C[a].rep).slice(0, 19);
  const tm = [{ c: -1, ...power(D) }].concat(L.map(id => { const sl = slotsOf(S.C[id].mg.fm), xs = pickXI(S, id, sl).xi.map((p, i) => p && [rateAt(p, sl[i][0]), sl[i][0]]).filter(Boolean); return { c: id, all: xs.reduce((s, x) => s + x[0], 0) / xs.length, atk: wavg(xs, ATK), def: wavg(xs, DEF) }; }));
  const o = tm.map((t, i) => i); for (let i = 19; i > 0; i--) { const j = r.int(0, i), t = o[i]; o[i] = o[j]; o[j] = t; }
  const rd = []; for (let k = 0; k < 19; k++) { const m = []; for (let i = 0; i < 10; i++) { const a = i ? o[(k + i) % 19] : o[19], b = o[(k + 19 - i) % 19]; m.push((i ? i % 2 : k % 2) ? [a, b] : [b, a]); } rd.push(m); }
  const rank = tm.map((t, i) => i).slice(1).sort((a, b) => tm[b].all - tm[a].all); return D.run = { r, tm, rd: rd.concat(rd.map(m => m.map(x => [x[1], x[0]]))), tb: tm.map(() => [0, 0, 0, 0, 0]), i: 0, used: 0, log: [], mom: null, st: D.xi.map(() => [0, 0]), strong: new Set(rank.slice(0, 9)) };   // 표: 승 무 패 득 실
}
const lam = (R, a, b, home) => 1.38 * Math.exp((R.tm[a].atk - R.tm[b].def) / SENS) * (home ? 1.13 : .9);
const add = (R, a, x, y) => { const t = R.tb[a]; t[x > y ? 0 : x === y ? 1 : 2]++; t[3] += x; t[4] += y; };
const pts = t => t[0] * 3 + t[1];
export const order = R => R.tb.map((t, i) => i).sort((a, b) => pts(R.tb[b]) - pts(R.tb[a]) || (R.tb[b][3] - R.tb[b][4]) - (R.tb[a][3] - R.tb[a][4]) || R.tb[b][3] - R.tb[a][3] || a - b);
export const PLAN = { go: [2.4, 2.1], keep: [.45, .4] };
const pmf = l => { const o = []; let p = Math.exp(-l); for (let i = 0; i < 8; i++) { o.push(p); p *= l / (i + 1); } return o; };
export function odds(R, k) { const m = R.mom, [f, g] = PLAN[k], A = pmf(m.lf * f), B = pmf(m.la * g); let w = 0, d = 0, s = 0; A.forEach((x, i) => B.forEach((y, j) => { s += x * y; if (i > j) w += x * y; else if (i === j) d += x * y; })); w = Math.round(w / s * 100); d = Math.round(d / s * 100); return [w, d, 100 - w - d]; }
// 한 경기 → {k:'mom'} 75분 승부처에서 멈춤 | {k:'res'} | {k:'end'}
export function step(D) {
  const R = D.run, r = R.r; if (R.mom) return { k: 'mom', m: R.mom }; if (R.i >= 38) return { k: 'end' };
  const [h, a] = R.rd[R.i].find(x => x[0] === 0 || x[1] === 0), op = h || a, home = h === 0, lf = lam(R, 0, op, home), la = lam(R, op, 0, !home), x = r.pois(lf * 5 / 6), y = r.pois(la * 5 / 6), m = { op, home, x, y, lf: lf / 6, la: la / 6 };
  if (x === y && R.used < CLUTCH && (R.strong.has(op) || R.i > 25)) { R.used++; R.mom = m; return { k: 'mom', m }; }
  return close(D, m, 1, 1);
}
export function decide(D, k) { const m = D.run.mom; D.run.mom = null; return close(D, m, PLAN[k][0], PLAN[k][1], k); }
function close(D, m, f, g, k) {
  const R = D.run, r = R.r, x = m.x + r.pois(m.lf * f), y = m.y + r.pois(m.la * g); for (const [h, a] of R.rd[R.i]) { if (h === 0 || a === 0) continue; const p = r.pois(lam(R, h, a, true)), q = r.pois(lam(R, a, h, false)); add(R, h, p, q); add(R, a, q, p); }
  add(R, 0, x, y); add(R, m.op, y, x); const ix = D.xi.map((p, i) => i), W = (t, e) => i => t[D.sl[i][0]] * Math.pow(D.xi[i].a[e] / 12, 1.15) + .02; for (let n = 0; n < x; n++) { const s = r.wpick(ix, W(GW, 4)); R.st[s][0]++; if (r() < .74) R.st[r.wpick(ix.filter(i => i !== s), W(AW, 3))][1]++; }
  const e = { op: R.tm[m.op].c, home: m.home, x, y, w: x > y ? 'W' : x === y ? 'D' : 'L', k: k || '', rk: 0 }; if (e.w === 'L' && !R.bad) R.bad = blame(D, e); R.i++; e.rk = order(R).indexOf(0) + 1; R.log.push(e); return { k: 'res', e };
}
// 무패를 깬 사람: 뒤로 갈수록, 능력이 낮을수록 잘 걸린다. 시즌 난수는 건드리지 않는다
const WHY = [['공을 뒤로 흘렸다', '골킥을 상대에게 줬다', '나오다 말고 서 있었다'], ['자책골을 넣었다', '페널티킥을 내줬다', '뒤에서 공을 뺏겼다'], ['백패스를 상대에게 줬다', '퇴장을 당했다', '공을 끌다 뺏겼다'], ['빈 골대를 못 넣었다', '페널티킥을 하늘로 찼다', '혼자 다섯 번 오프사이드에 걸렸다']];
function blame(D, e) { const R = D.run, r = maker((D.seed ^ 0x1b873593) + R.i * 131), i = r.wpick(D.xi.map((p, i) => i), i => [2, 3, 1.4, e.x ? .5 : 2.4][LINE(D.sl[i][0])] * 100 / rateAt(D.xi[i], D.sl[i][0])); return { p: D.xi[i], n: R.i + 1, op: e.op, x: e.x, y: e.y, why: r.pick(WHY[LINE(D.sl[i][0])]) }; }
export function result(D) {
  const R = D.run, [w, d, l, gf, ga] = R.tb[0], rk = order(R).indexOf(0) + 1, best = j => { const i = R.st.map((s, i) => i).sort((a, b) => R.st[b][j] - R.st[a][j])[0]; return [D.xi[i], R.st[i][j]]; };
  let run = 0, cur = 0; for (const e of R.log) { cur = e.w === 'L' ? 0 : cur + 1; run = Math.max(run, cur); }
  return { w, d, l, gf, ga, rk, pts: w * 3 + d, run, bad: R.bad || null, top: best(0), ast: best(1), g: w === 38 ? '38전 전승' : !l && rk === 1 ? '무패 우승' : !l ? '무패 시즌' : rk === 1 ? '리그 우승' : l === 1 ? '딱 한 번 졌다' : rk === 2 ? '준우승' : rk <= 4 ? '상위권' : rk <= 10 ? '중위권' : rk <= 17 ? '하위권' : '강등' };
}
export const better = (a, b) => !b || (a.l === 0) > (b.l === 0) || (a.l === 0) === (b.l === 0) && a.pts > b.pts;
