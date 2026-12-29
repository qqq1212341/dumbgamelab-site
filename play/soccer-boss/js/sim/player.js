// 선수 만들기와 선수 하나에 대한 계산(능력·몸값·역할 평점).
import { nameBank, EAST, faceGroup } from '../data/names.js';
import { weights, GROUP, ROLES, rolesAt, roleOf, PERSON } from '../data/football.js';
import { clamp } from './rng.js';
export const DAY = 86400000;
export const EPOCH = Date.UTC(2026, 6, 1);                       // 0일 = 2026년 7월 1일
export const dateOf = d => new Date(EPOCH + d * DAY);
export const dayOf = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - EPOCH) / DAY);
export const age = (p, day) => Math.floor((day - p.b) / 365.25);
// 자리마다 함께 볼 수 있는 이웃 자리 [자리, 숙련도 확률 폭]
const NEAR = { 0:[], 1:[[4,.7],[2,.25],[7,.25]], 2:[[1,.15],[3,.12],[5,.25]], 3:[[6,.7],[2,.2],[9,.25]], 4:[[1,.8],[7,.5]], 5:[[8,.75],[2,.25]], 6:[[3,.8],[9,.5]], 7:[[10,.75],[4,.25],[9,.35]], 8:[[5,.5],[11,.45]], 9:[[12,.75],[6,.25],[7,.35]], 10:[[7,.6],[12,.55],[13,.25],[11,.25]], 11:[[8,.55],[10,.3],[12,.3],[13,.3]], 12:[[9,.6],[10,.55],[13,.25],[11,.25]], 13:[[11,.3],[10,.25],[12,.2]] };
export function attrsFor(r, pos, ca) {
  const w = weights(pos), base = 3.4 + ca * .066;                  // 능력 180 → 주요 능력 15~16
  const a = w.map((k, i) => clamp(Math.round(r.g(base + (k - 3.1) * (k >= 3 ? 1.05 : 1.55), 1.55)), 1, 20));
  if (pos !== 0) return a;
  return a;
}
// 자리 가중치로 잰 능력(1~200). 능력치가 오르내리면 이 값도 같이 움직인다
export function caOf(a, pos) {
  const w = weights(pos); let s = 0, n = 0;
  for (let i = 0; i < 17; i++) { const k = w[i] * w[i]; s += a[i] * k; n += k; }
  return clamp((s / n - 4.25) / .066, 1, 200);
}
export const mainPos = p => p.m;
export const prof = (p, pos) => p.pos[pos] || 0;
export function newName(r, nat) { const [f, l] = nameBank(nat); return [r.pick(f), r.pick(l)]; }
export const full = p => EAST.has(p.nat) ? p.n[1] + p.n[0] : p.n[0] + ' ' + p.n[1];
export const last = p => EAST.has(p.nat) ? p.n[1] + p.n[0] : p.n[1];
export const listName = p => EAST.has(p.nat) ? p.n[1] + p.n[0] : p.n[1] + ', ' + p.n[0][0];
export function newPlayer(r, id, o) {                              // o: nat pos ca age day pa?
  const pos = {}; pos[o.pos] = 20;
  for (const [q, c] of NEAR[o.pos]) if (r() < c) pos[q] = r.int(11, 19);
  const left = [3, 6, 9, 12].includes(o.pos), side = [1, 4, 7, 10].includes(o.pos);
  const foot = r() < (left ? .82 : side ? .1 : .22) ? 'L' : 'R', weak = clamp(Math.round(r.g(9, 4)), 2, 19);
  const g = Math.max(0, 27 - o.age), room = o.age >= 28 ? r.int(0, 4) : Math.round(Math.abs(r.g(0, 1)) * g * 5.2 + r() * g * 2);
  const a = attrsFor(r, o.pos, o.ca), ca = Math.round(caOf(a, o.pos));
  const fr = r(), fg = faceGroup(o.nat, fr), young = o.age <= 20 && r() < .3 && fg !== 'asia';
  const p = {
    id, n: newName(r, o.nat), nat: o.nat, b: o.day - Math.round((o.age + r() * .99) * 365.25), m: o.pos, pos, ft: foot === 'L' ? [20, weak] : [weak, 20],
    a, x: 0, ca, pa: clamp(o.pa || ca + room, ca, 198), f: fg, fi: r.int(0, 47), c: -1, w: 0, ex: 0, st: 2, cond: 100, mor: 4,
    pe: r.int(0, PERSON.length - 1), hc: r.int(6, 19), hi: r.int(2, 17), hp: r.int(5, 19), ha: r.int(4, 19), ht: Math.round(r.g([190,181,188,181,180,184,180,179,181,179,178,180,178,184][o.pos], 5)),
    s: stat0(), h: [], fo: [], tr: [], caps: 0, ig: 0,
  };
  if (o.nat && o.ca > 118) { p.caps = Math.max(0, Math.round((o.age - 20) * r() * (o.ca - 105) * .11)); p.ig = Math.round(p.caps * [0,.02,.05,.02,.03,.04,.03,.12,.08,.12,.2,.18,.2,.35][o.pos] * r()); }
  return p;
}
export const stat0 = () => ({ ap: 0, sb: 0, g: 0, as: 0, y: 0, r: 0, mo: 0, rt: 0, cs: 0, sh: 0, ta: 0, kp: 0, pa: 0, pt: 0, min: 0 });
export const apps = s => s.ap + s.sb;
export const avgR = s => apps(s) ? s.rt / apps(s) : 0;
export const bestRole = (p, pos = p.m) => { let b = null, bs = -1; for (const r of rolesAt(pos)) { const s = roleScore(p, r); if (s > bs) { bs = s; b = r; } } return b; };
export function roleScore(p, role) { let s = 0; for (const k of role.key) s += p.a[k]; return s / role.key.length; }
// 이 자리에서 이 선수의 실제 능력(1~200): 자리 숙련도와 몸 상태는 뺀 순수 전력 / 자리 숙련도만 곱한 값
export function rateAt(p, pos) {
  const f = prof(p, pos); if (pos === 0 ? p.m !== 0 : p.m === 0) return 5;
  return caOf(p.a, pos) * (.55 + .45 * Math.max(f, 4) / 20);
}
export function value(p, day, clubRep = 60) {                       // 유로(만 단위 반올림)
  const y = age(p, day), eff = p.ca + clamp((26 - y) / 8, 0, 1) * (p.pa - p.ca) * .72;
  let v = 3200 * Math.exp(eff * .0585);                            // 100→110만 130→640만 160→3,700만 180→1.2억
  v *= y <= 24 ? 1.1 : y <= 28 ? 1.05 : y <= 30 ? .78 : y <= 32 ? .45 : y <= 34 ? .22 : .08;
  if (p.m === 0) v *= .7;
  const left = (p.ex - day) / 365; v *= left < .5 ? .35 : left < 1.1 ? .62 : left < 2 ? .86 : 1;
  v *= .72 + clubRep / 220; if (avgR(p.s) > 7.2 && apps(p.s) > 8) v *= 1.12;
  return nice(v);
}
export const nice = v => { if (v < 1000) return Math.round(v / 50) * 50; const k = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / k) * k; };
export const wageFor = (p, rep, day) => { const e = Math.max(p.ca, p.ca + (age(p, day) < 22 ? (p.pa - p.ca) * .15 : 0)); return nice(Math.max(250, 210 * Math.exp(e * .0335) * Math.pow(rep / 80, 1.7))); };   // 주급
export const isGK = p => p.m === 0;
export const posText = p => {                                      // «D/WB L», «AM RLC» 꼴
  const by = {}; for (const k of Object.keys(p.pos)) { if (p.pos[k] < 10) continue; const t = ['GK','D R','D C','D L','WB R','DM','WB L','M R','M C','M L','AM R','AM C','AM L','ST'][k].split(' '); (by[t[0]] = by[t[0]] || []).push(t[1] || ''); }
  const m = new Map(); for (const k of ['GK','D','WB','DM','M','AM','ST']) if (by[k]) { const s = ['R','L','C'].filter(x => by[k].includes(x)).join(''); m.set(s, (m.get(s) ? m.get(s) + '/' : '') + k); }
  return [...m].map(([s, k]) => (k + ' ' + s).trim()).join(', ');
};
export const stars = (ca, ref) => clamp(Math.round((2.5 + (ca - ref) / 13) * 2) / 2, .5, 5);   // 우리 선수단 평균 대비 별
export { GROUP, ROLES, roleOf };
