// AI 끼리의 경기. 22명 엔진과 골·슛·평점 분포를 맞춘 빠른 계산(전술 엔진을 하루 백여 경기 돌릴 수 없으므로).
import { rateAt } from './player.js';
import { clamp } from './rng.js';
import { INJ } from '../data/football.js';
export const GW = [0, .5, .6, .5, .6, .9, .6, 2.2, 1.6, 2.2, 3.2, 3, 3.2, 4.3], AW = [.1, 1.6, .4, 1.6, 2, 1.2, 2, 2.8, 2.2, 2.8, 3.2, 3.6, 3.2, 1.8];
export const strength = side => { if (!side.xi.length) return 20; let s = 0; for (const q of side.xi) s += rateAt(q.p, q.slot[0]) * (.8 + .2 * q.p.cond / 100) * (.975 + q.p.mor * .006); return s / 11; };
export function lambdas(H, W, neutral) { const d = strength(H) - strength(W); return [1.4 * Math.exp(d / 62) * (neutral ? 1 : 1.13), 1.4 * Math.exp(-d / 62) * (neutral ? 1 : .9)]; }
export function quick(r, H, W, o = {}) {
  const lam = lambdas(H, W, o.neutral), sides = [H, W], L = [];
  const res = { g: [0, 0], goals: [], pens: null, et: false, rows: [[], []], inj: [], st: [{}, {}] };
  for (const s of [0, 1]) {
    const xi = sides[s].xi.map(q => ({ p: q.p, pos: q.slot[0], from: 0, to: 90, rt: 0, g: 0, as: 0, y: 0, r: 0 })), subs = sides[s].subs.filter(p => p.m !== 0), n = Math.min(subs.length, r.int(3, 5));
    for (let i = 0; i < n; i++) { const on = xi.filter(q => q.from === 0 && q.to === 90 && q.pos !== 0 && q.p.id !== undefined); if (!on.length) break; const q = r.wpick(on, z => 110 - z.p.cond + (z.pos > 6 ? 12 : 4)), sp = subs.map(p => [p, rateAt(p, q.pos)]).filter(z => !xi.some(e => e.p === z[0])).sort((a, b) => b[1] - a[1])[0]; if (!sp || sp[1] < 25) continue; const m = r.int(56, 86); q.to = m; xi.push({ p: sp[0], pos: q.pos, from: m, to: 90, rt: 0, g: 0, as: 0, y: 0, r: 0 }); }
    L.push(xi);
  }
  const score = (s, m) => { const on = L[s].filter(q => q.from <= m && q.to >= m && !q.r), q = r.wpick(on, z => GW[z.pos] * Math.pow(z.p.a[4] / 12, 1.15) + .02); let a = null; if (r() < .74) { const c = on.filter(z => z !== q); if (c.length) a = r.wpick(c, z => AW[z.pos] * z.p.a[3] / 12 + .05); } const pen = !a && r() < .3; q.g++; if (a) a.as++; res.g[s]++; res.goals.push([q.p.id, a ? a.p.id : -1, m, s, pen ? 1 : 0]); };
  for (const s of [0, 1]) { const n = r.pois(lam[s]); for (let i = 0; i < n; i++) score(s, r.int(1, 45) + (r() < .53 ? 45 : 0)); }
  const tied = () => o.agg ? o.agg[0] + res.g[0] === o.agg[1] + res.g[1] : res.g[0] === res.g[1];
  if (o.ko && tied()) { res.et = true; for (const s of [0, 1]) { for (const q of L[s]) if (q.to === 90) q.to = 120; const n = r.pois(lam[s] * .3); for (let i = 0; i < n; i++) score(s, r.int(91, 120)); } if (tied()) { let a = 0, b = 0; while (a === b) { a = 0; b = 0; for (let i = 0; i < 5; i++) { if (r() < .76) a++; if (r() < .76) b++; } if (a === b) { if (r() < .5) a++; else b++; } } res.pens = [a, b]; } }
  res.goals.sort((x, y) => x[2] - y[2]);
  for (const s of [0, 1]) {
    const d = res.g[s] - res.g[1 - s], cs = res.g[1 - s] === 0, base = 6.62 + clamp(d, -3, 3) * .16;
    for (const q of L[s]) { const full = (q.to - q.from) / 90; if (r() < (.045 + q.p.a[7] * .005 + (q.pos < 9 ? .03 : 0)) * full) { q.y = 1; if (r() < .035) q.r = 1; } else if (r() < .0022) q.r = 1;
      q.rt = clamp(Math.round((base + (q.from ? -.1 : 0) + r.g(0, .42) + q.g * .95 + q.as * .6 + (cs && q.pos < 5 && full > .6 ? .42 : 0) - (q.pos < 5 ? res.g[1 - s] * .1 : 0) - q.y * .15 - q.r * 1.3) * 10) / 10, 4, 10);
      if (r() < .0085 * full * (.5 + q.p.hi / 14)) res.inj.push([q.p.id, injury(r, q.p)]); }
    const sh = r.pois(lam[s] * 5.2 + 5), ot = Math.max(res.g[s], Math.round(sh * (.3 + r() * .14))); res.st[s] = { sh, ot, xg: Math.round((lam[s] * .7 + res.g[s] * .3) * 100) / 100, co: r.pois(4.7), fo: r.pois(11.5), pos: 0 };
  }
  const ps = clamp(50 + (lam[0] - lam[1]) * 9 + r.g(0, 4), 28, 72); res.st[0].pos = Math.round(ps); res.st[1].pos = 100 - res.st[0].pos; res.rows = L; return res;
}
export function injury(r, p) { const k = r.wpick(INJ, x => 60 / (x[1] + 10)); return { n: k[0], len: Math.max(2, Math.round(k[1] * (.6 + r() * .9) * (.85 + p.hi * .02))) }; }
// 22명 엔진 결과를 같은 꼴로
export function fromEngine(r, M) {
  const T = M.T, res = { g: [T[0].g, T[1].g], goals: [], pens: M.pens ? M.pens.s : null, et: M.half > 2, rows: [[], []], inj: [], st: [0, 1].map(s => ({ ...T[s].st })) };
  for (const e of M.ev) { if (e.type === 'goal') res.goals.push([e.p, e.asp, e.m, e.tm, e.pen ? 1 : 0]); }
  const tot = T[0].st.pos + T[1].st.pos || 1; for (const s of [0, 1]) { res.st[s].pos = Math.round(T[s].st.pos / tot * 100); res.st[s].xg = Math.round(T[s].st.xg * 100) / 100;
    for (const q of T[s].u.concat(T[s].out)) { const id = q.p.id, n = t => M.ev.filter(e => e.type === t && e.p === id).length; res.rows[s].push({ p: q.p, pos: q.slot[0], from: q.from, to: q.to || 90, rt: q.rt, g: q.st.g, as: q.st.as, y: n('yellow') ? 1 : 0, r: q.red || n('red') ? 1 : 0, st: q.st, cond: q.cond }); if (n('injury')) res.inj.push([id, injury(r, q.p)]); } }
  return res;
}
