// 대회: 리그·국내 컵·대륙 대회의 일정, 순위표, 대진 추첨, 승강.
// 경기 한 줄 = {i, c:대회, rd, d:날짜, h, a, g:[홈,원정]|null, p:승부차기, et, f1:1차전 번호, n:중립, sc:[[득점자,도움,분,팀,페널티]], lb:단계 이름}
import { cupName, EURO, ASIA, CLUB_NATS } from '../data/clubs.js';
import { DAY, EPOCH, dayOf } from './player.js';
import { league } from './world.js';
const sat = (y, m, d) => { let x = dayOf(y, m, d); while (new Date(EPOCH + x * DAY).getUTCDay() !== 6) x++; return x; };
export const prizeOf = { cup: [0, 60, 120, 260, 500, 1100, 2600], euro: [18000, 0], asia: [900, 0] };       // 천 유로
export function addFx(S, o) { const f = { i: S.FX.length, g: null, p: null, sc: [], ...o }; S.FX.push(f); if (S._by) (S._by[f.d] = S._by[f.d] || []).push(f); return f; }
export const byDay = (S, d) => { if (!S._by) { const m = {}; for (const f of S.FX) (m[f.d] = m[f.d] || []).push(f); Object.defineProperty(S, '_by', { value: m, configurable: true, enumerable: false, writable: true }); } return S._by[d] || []; };
export const comp = (S, id) => S.K.find(k => k.id === id);
export const row = () => [0, 0, 0, 0, 0, 0, 0];                     // 경기 승 무 패 득 실 점
export function newSeason(S, r) {
  if (S.nx) { for (const L of S.L) if (S.nx[L.id]) { L.cl = S.nx[L.id]; for (const c of L.cl) S.C[c].lg = L.id; } S.nx = null; }
  const y = 2026 + (S.sn - 2026), w0 = sat(y, 8, 8), WE = i => w0 + i * 7, WD = i => w0 + 4 + i * 7; S.FX = []; delete S._by; S.K = [];
  for (const L of S.L) {
    const n = L.cl.length, legs = n <= 14 ? 3 : 2, R = (n - 1) * legs, tb = {}; for (const c of L.cl) tb[c] = row();
    S.K.push({ id: L.id, t: 'lg', n: L.ko, nat: L.nat, tb, R, done: 0 });
    const dates = [], start = R > 38 ? 0 : 1, last = 41; const need = Math.min(R, last - start + 1); for (let i = 0; i < need; i++) dates.push(WE(start + Math.round(i * (last - start) / Math.max(1, need - 1))));
    const mid = [1, 4, 6, 9, 11, 14, 16, 20, 24, 28, 30]; for (let i = 0; dates.length < R; i++) dates.push(WD(mid[i])); dates.sort((a, b) => a - b);
    const t = r_shuffle(r, L.cl), rounds = []; for (let k = 0; k < n - 1; k++) { const m = []; for (let i = 0; i < n / 2; i++) { const a = i === 0 ? t[n - 1] : t[(k + i) % (n - 1)], b = t[(k + n - 1 - i) % (n - 1)]; m.push((i === 0 ? k % 2 : i % 2) ? [a, b] : [b, a]); } rounds.push(m); }
    const all = rounds.concat(rounds.map(m => m.map(x => [x[1], x[0]]))); if (legs === 3) all.push(...rounds.map((m, k) => k % 2 ? m.map(x => [x[1], x[0]]) : m));
    all.forEach((m, k) => m.forEach(([h, a], i) => { const wk = (dates[k] - w0) % 7 === 0; addFx(S, { c: L.id, rd: k + 1, d: dates[k] + (wk && k < R - 1 && i % 5 > 2 ? 1 : 0), h, a }); }));
  }
  for (const nat of CLUB_NATS) {
    const cl = [].concat(...S.L.filter(l => l.nat === nat).map(l => l.cl)).sort((a, b) => S.C[b].rep - S.C[a].rep); let size = 2; while (size < cl.length) size *= 2;
    const nR = Math.log2(size), dts = [WD(2), WD(8), WD(13), WD(22), WD(25), WD(35)].slice(6 - (nR - 1)).concat([WE(42)]); const bye = size - cl.length;
    const K = { id: 'C' + nat, t: 'ko', n: cupName(nat), nat, dts, legs: dts.map(() => 1), al: cl.slice(0, bye), rd: 0, nR, wait: [], fin: null }; S.K.push(K); draw(S, r, K, cl.slice(bye));
  }
  const ent = S.q || { eu: [['EN1', 5], ['ES1', 5], ['IT1', 5], ['DE1', 5], ['FR1', 4], ['PT1', 4], ['NL1', 4]].reduce((o, [l, n]) => o.concat(league(S, l).cl.slice().sort((a, b) => S.C[b].rep - S.C[a].rep).slice(0, n)), []), as: league(S, 'KR1').cl.slice().sort((a, b) => S.C[b].rep - S.C[a].rep).slice(0, 4).concat(S.C.filter(c => !c.lg && c.id >= 254).map(c => c.id)) };
  const md = [5, 7, 10, 12, 15, 17].map(WD);
  groups(S, r, { id: 'EU', n: EURO, ent: ent.eu, md, ko: [[WD(27), WD(29)], [WD(33), WD(34)], [WD(37), WD(38)], [WE(43)]] }); groups(S, r, { id: 'AS', n: ASIA, ent: ent.as, md, ko: [[WD(33), WD(34)], [WD(37), WD(38)], [WE(43)]] });
  S.end = WE(45);
}
const r_shuffle = (r, a) => { const o = a.slice(); for (let i = o.length - 1; i > 0; i--) { const j = r.int(0, i), t = o[i]; o[i] = o[j]; o[j] = t; } return o; };
function groups(S, r, o) {
  const e = o.ent.slice().sort((a, b) => S.C[b].rep - S.C[a].rep), G = e.length / 4, gr = []; for (let g = 0; g < G; g++) gr.push([]); for (let k = 0; k < 4; k++) r_shuffle(r, e.slice(k * G, (k + 1) * G)).forEach((c, g) => gr[g].push(c));
  const tb = {}; for (const c of e) tb[c] = row(); S.K.push({ id: o.id, t: 'gr', n: o.n, gr, tb, ko: o.ko, rd: 0, left: G * 12, al: [], fin: null });
  const P = [[[0, 3], [1, 2]], [[2, 0], [3, 1]], [[0, 1], [2, 3]], [[1, 0], [3, 2]], [[0, 2], [1, 3]], [[3, 0], [2, 1]]];
  gr.forEach((q, g) => P.forEach((m, k) => m.forEach(([a, b]) => addFx(S, { c: o.id, rd: k + 1, d: o.md[k] - (g % 2), h: q[a], a: q[b], gr: g }))));
}
export const stage = n => n === 1 ? '결승' : n === 2 ? '준결승' : n === 4 ? '8강' : n * 2 + '강';
function draw(S, r, K, cl) {
  const t = r_shuffle(r, cl), dt = K.dts[K.rd], legs = K.legs[K.rd] || 1, n = t.length / 2; K.left = n; K.cur = n; K.win = []; const lb = K.id[0] === 'C' && K.rd === 0 && K.al.length ? '1라운드' : stage(n);
  for (let i = 0; i < n; i++) { let h = t[i * 2], a = t[i * 2 + 1]; if (n === 1 && legs === 1) { addFx(S, { c: K.id, rd: 90 + K.rd, d: dt, h, a, n: 1, k: 1, lb }); continue; } if (legs === 2) { if (S.C[h].rep > S.C[a].rep) { const z = h; h = a; a = z; } const f = addFx(S, { c: K.id, rd: 90 + K.rd, d: K.ko[K.rd][0] - (i % 2), h, a, lb: lb + ' 1차전' }); addFx(S, { c: K.id, rd: 90 + K.rd, d: K.ko[K.rd][1] - (i % 2), h: a, a: h, k: 1, f1: f.i, lb: lb + ' 2차전' }); } else addFx(S, { c: K.id, rd: 90 + K.rd, d: dt, h, a, k: 1, lb }); }
  K.rd++;
}
export const agg = (S, f) => f.f1 != null && S.FX[f.f1].g ? [S.FX[f.f1].g[1], S.FX[f.f1].g[0]] : null;
export function winner(S, f) { if (!f.g) return -1; const a = agg(S, f) || [0, 0], x = f.g[0] + a[0], y = f.g[1] + a[1]; if (x !== y) return x > y ? f.h : f.a; return f.p ? (f.p[0] > f.p[1] ? f.h : f.a) : -1; }
const put = (t, g, o) => { t[0]++; t[4] += g; t[5] += o; if (g > o) { t[1]++; t[6] += 3; } else if (g === o) { t[2]++; t[6]++; } else t[3]++; };
export const sortTb = tb => Object.keys(tb).map(Number).sort((a, b) => tb[b][6] - tb[a][6] || (tb[b][4] - tb[b][5]) - (tb[a][4] - tb[a][5]) || tb[b][4] - tb[a][4] || a - b);
export const table = (S, id, g) => { const K = comp(S, id); if (g == null) return K._o = sortTb(K.tb); const t = {}; for (const c of K.gr[g]) t[c] = K.tb[c]; return sortTb(t); };
export const rankOf = (S, cid) => { const c = S.C[cid]; if (!c.lg) return 0; return table(S, c.lg).indexOf(cid) + 1; };
// 경기 결과를 대회에 넣는다. 돌려주는 값 = 새로 생긴 소식 [{k:'cup'|'title'|'draw', …}]
export function record(S, r, f) {
  const K = comp(S, f.c), out = []; if (!K) return out;
  if (K.t === 'lg') {
    put(K.tb[f.h], f.g[0], f.g[1]); put(K.tb[f.a], f.g[1], f.g[0]); K.done++;
    if (K.done === K.R * Object.keys(K.tb).length / 2 && !K.fin) { const o = sortTb(K.tb); K.fin = o; out.push({ k: 'title', K, c: o[0], u: o[1] }); playoff(S, K, o); }
    return out;
  }
  if (K.t === 'gr' && f.rd < 90) { put(K.tb[f.h], f.g[0], f.g[1]); put(K.tb[f.a], f.g[1], f.g[0]); if (--K.left === 0) { const q = []; K.gr.forEach((g, i) => q.push(...table(S, K.id, i).slice(0, 2))); K.dts = K.ko.map(x => x[0]); K.legs = K.ko.map(x => x.length); K.nR = K.ko.length; draw(S, r, K, q); out.push({ k: 'draw', K, cl: q }); } return out; }
  if (!f.k) return out; const w = winner(S, f), l = w === f.h ? f.a : f.h; K.win.push(w); out.push({ k: 'ko', K, w, l, f });
  if (--K.left === 0) { const cl = K.win.concat(K.al || []); K.al = []; if (cl.length === 1) { K.fin = [w, l]; out.push({ k: 'title', K, c: w, u: l }); } else { draw(S, r, K, cl); out.push({ k: 'draw', K, cl }); } }
  return out;
}
export const promo = n => n >= 18 ? 3 : 2;
function playoff(S, K, o) {
  const L = league(S, K.id); if (L.tier !== 2) return; const up = promo(S.L.find(l => l.nat === L.nat && l.tier === 1).cl.length), q = o.slice(up - 1, up + 3), P = { id: 'P' + K.nat, t: 'ko', n: K.n + ' 승격 플레이오프', nat: K.nat, dts: [S.day + 4, S.day + 11], legs: [1, 1], al: [], rd: 1, nR: 2, left: 2, cur: 2, win: [], fin: null }; S.K.push(P);
  addFx(S, { c: P.id, rd: 90, d: P.dts[0], h: q[0], a: q[3], k: 1, lb: '준결승' }); addFx(S, { c: P.id, rd: 90, d: P.dts[0], h: q[1], a: q[2], k: 1, lb: '준결승' });
}
// 시즌 마감: 우승 기록·승강·다음 시즌 대륙 대회 진출. 순위는 그대로 돌려준다
export function closeSeason(S) {
  const res = { champ: {}, up: [], down: [], fin: {} }; S.nx = {}; for (const K of S.K) { if (K.t === 'lg' && !K.fin) K.fin = sortTb(K.tb); if (K.fin) { res.champ[K.id] = K.fin[0]; res.fin[K.id] = K.fin.slice(); } }
  for (const nat of CLUB_NATS) { const a = S.L.find(l => l.nat === nat && l.tier === 1), b = S.L.find(l => l.nat === nat && l.tier === 2); const A = comp(S, a.id).fin; S.nx[a.id] = A.slice(); if (!b) continue;
    const B = comp(S, b.id).fin, n = promo(A.length), P = comp(S, 'P' + nat), up = B.slice(0, n - 1).concat(P && P.fin ? [P.fin[0]] : [B[n - 1]]), dn = A.slice(-n); S.nx[a.id] = A.slice(0, -n).concat(up); S.nx[b.id] = dn.concat(B.filter(c => !up.includes(c))); res.up.push(...up); res.down.push(...dn); }
  const top = (l, n) => comp(S, l).fin.slice(0, n), eu = [['EN1', 5], ['ES1', 5], ['IT1', 5], ['DE1', 5], ['FR1', 4], ['PT1', 4], ['NL1', 4]].reduce((o, [l, n]) => o.concat(top(l, n)), []);
  S.q = { eu, as: top('KR1', 4).concat(S.C.filter(c => c.id >= 254).map(c => c.id)) }; return res;
}
// 라이브 순위: 지금 뛰는 경기까지 더한 표
export function liveTable(S, id, live) { const tb = {}, K = comp(S, id); for (const c of Object.keys(K.tb)) tb[c] = K.tb[c].slice(); for (const [h, a, x, y] of live) { if (tb[h]) put(tb[h], x, y); if (tb[a]) put(tb[a], y, x); } return sortTb(tb).map(c => [c, tb[c]]); }
