// 22명이 실제로 뛰는 경기 엔진. 화면은 이 엔진이 남긴 자리 기록을 그대로 그린다(결과를 먼저 정하고 꾸미지 않는다).
// 좌표 = 미터. 팀 기준 좌표 u(자기 골문 0 → 상대 골문 105) v(왼쪽 0 → 오른쪽 68).
import { A, POS, roleOf, TAC0 } from '../data/football.js';
import { clamp } from './rng.js';
import { rateAt, prof, last } from './player.js';
export const DT = .25, LX = 105, LY = 68;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const MEN = [.16, .11, .05, 0, -.03, -.08, -.14];                   // 경기 성향 → 앞으로 나가는 정도
export function unit(p, slot, i) {                                  // 경기에 나선 선수 하나
  const fam = clamp(prof(p, slot[0]), 3, 20) / 20, role = roleOf(slot[2]);
  const k = (.72 + .28 * fam) * (.955 + .09 * (p.mor == null ? 4 : p.mor) / 6 + (p.boost || 0));
  const a = p.a.map((v, j) => (j < 7 && p.m === 0 !== (slot[0] === 0)) ? Math.min(v, 4) : (j >= 14 ? v : v * k));
  return { p, a, slot, role, run:0, keep:0, hold:0, act:0, tm:0, hurt:0, red:0, t: role.t, i, x: 0, y: 0, vx: 0, vy: 0, cond: p.cond, stun: 0, y1: 0, off: false, jx: 0, jy: 0, tx: 0, ty: 0, rt: 6.2, st: { g:0, as:0, sh:0, ot:0, pa:0, pc:0, kp:0, ta:0, tl:0, in:0, dr:0, fo:0, sv:0, cr:0, hd:0, km:0 }, from: 0, to: 0 };
}
export function createMatch(r, H, W, o = {}) {
  // H·W = { id, name, xi:[{p, slot}], subs:[p], tac, rep, ai }
  const T = [H, W].map((t, s) => ({
    s, boost: 0, shout: 0, until: 0, id: t.id, name: t.name, tac: { ...TAC0, ...t.tac }, u: t.xi.map((q, i) => unit(q.p, q.slot, i)), bench: t.subs.slice(), used: 0, stops: 0, out: [], ai: t.ai !== false,
    sp: t.sp || {}, cap: (t.cap || []).slice(), captain: -1, leadership: 0, conceded: -Infinity, g: 0, st: { sh:0, ot:0, xg:0, pos:0, pa:0, pc:0, co:0, fo:0, of:0, y:0, r:0, sv:0, cl:0, ta:0, cr:0, bc:0, zone:[0,0,0], third:[0,0,0] },
  }));
  const M = { r, T, t: 0, half: 1, min: 0, dir: [1, -1], b: { x: 52.5, y: 34, z: 0, vx: 0, vy: 0, vz: 0, own: null, last: null, tgt: null, high: 0, hold: 0 }, dead: null, ev: [], poss: 0, over: false, add: [0, 0, 0, 0], lastPass: null, ko: !!o.ko, home: o.neutral ? 0 : 1, ref: { x: 48, y: 40 }, shot: null, look: 0, mode: 'play', agg: o.agg || null, pens: null, brk: false };
  M.att = o.att || 0;
  let roster;
  const all = () => roster || (roster = T[0].u.concat(T[1].u));
  const U = (tm, x) => M.dir[tm] > 0 ? x : LX - x, V = (tm, y) => M.dir[tm] > 0 ? y : LY - y;
  const X = U, Y = V;                                               // 두 변환은 서로의 역이다

  for (const q of T[0].u) q.tm = 0; for (const q of T[1].u) q.tm = 1;
  const say = (type, tm, q, x = {}) => { const e = { half: M.half, t: M.t, m: minute(M), type, tm, p: q ? q.p.id : -1, n: q ? last(q.p) : '', ...x }; M.ev.push(e); return e; };
  const add = (q, d) => { q.rt = clamp(q.rt + d, 3, 10); };
  const fit = q => .62 + .38 * clamp(q.cond, 30, 100) / 100;
  // 선발과 교체 선수 중 우선순위가 가장 높은 한 명만 영향을 준다.
  function captain(tm, order = T[tm].cap) {
    const t = T[tm];
    t.cap = order.slice();
    t.captain = -1; t.leadership = 0;
    for (const id of t.cap) {
      const q = t.u.find(u => u.p.id === id && !u.off);
      if (!q) continue;
      t.captain = id; t.leadership = clamp(q.p.a[A.lea] / 20, 0, 1);
      break;
    }
  }
  captain(0); captain(1);
  M.setCaptain = captain;
  // 실점 뒤 동점까지 회복한 사기를 유지하고 합산 열세에서 집중한다. 두 효과는 중첩하지 않는다.
  const focus = tm => {
    const t = T[tm];
    if (!t.leadership) return 0;
    const lead = t.g - T[1-tm].g + (M.agg ? M.agg[tm] - M.agg[1-tm] : 0);
    const low = on(tm).reduce((v,q) => v + Math.max(0, 4 - q.p.mor), 0) / on(tm).length;
    const shaken = t.conceded >= 0 && lead <= 0 ? .8 : Math.min(.5, low * .2);
    return t.leadership * (lead < 0 ? 1 : shaken);
  };
  const sk = (q, k) => {
    const t = T[q.tm];
    const talk = t.boost + (M.t < t.until ? t.shout : 0);
    const mood = talk < 0 ? talk * (1 - .3 * t.leadership) : talk;
    return (12.5 + (q.a[k] - 12.5) * .48) * fit(q) * (1 + mood);
  };                              // 지친 만큼 깎인 능력치
  const gkOf = tm => T[tm].u.find(q => q.slot[0] === 0 && !q.off) || T[tm].u.find(q => !q.off);
  const cache = [null, null]; const on = tm => cache[tm] || (cache[tm] = T[tm].u.filter(q => !q.off));   // 교체·퇴장 때만 새로 센다

  // ── 자리 잡기 ──────────────────────────────
  function shape(tm) {
    const team = T[tm], tac = team.tac, have = M.poss === tm, b = M.b, ub = U(tm, b.x), vb = V(tm, b.y);
    const men = MEN[tac.men], wid = [1.2, 1, .80][tac.wid];
    const line = [3.4, 0, -3.8][tac.lin] + men * 18;
    let L, F;
    if (have) { L = clamp(ub - 31 + line, 17, 57); F = clamp(ub + 23 + men * 22, 50, 97); }
    else { L = clamp(ub * .58 - 5 + line, 7 + (ub > 26 ? 5 : 0), 50); F = L + 34 + men * 20; }
    if (have && M.lineOff) F = Math.min(F, M.lineOff[tm] + 1.5);
    const opp = on(1 - tm);
    for (const q of team.u) {
      if (q.off) continue;
      const [ps, sy] = q.slot, d0 = POS[ps][2];
      if (ps === 0) {                                               // 골키퍼
        const goalD = hyp(ub, vb - 34), out = clamp(ub * (q.t.pas ? .17 : .11), 1, 17);
        q.tx = X(tm, goalD < 22 ? clamp(1.2 + goalD * .11, 1, 4.5) : out); q.ty = Y(tm, 34 + clamp((vb - 34) * (goalD < 22 ? .30 : .12), -3.4, 3.4)); continue;
      }
      const d = clamp((d0 - .18) / .78, 0, 1), t = q.t;
      let u = L + d * (F - L), v = 34 + (sy - .5) * 68 * (have ? 1.02 * wid : .70);
      if (have) {
        v += (vb - 34) * .16;
        if (t.run) u += t.run * (ub > 38 ? 11 : 4) * (.6 + q.a[11] / 25);
        if (t.wide) v += (sy > .5 ? 1 : sy < .5 ? -1 : 0) * t.wide * 9;
        if (t.drop) u -= t.drop * 11;
        if (t.hold) u -= t.hold * 2.5;
        if (tac.foc === 1 || tac.foc === 3) v += (tac.foc === 1 ? -2.4 : 2.4);
        if (d > .5 && ub > 70 && Math.abs(sy - .5) < .3) u = Math.max(u, 90);   // 박스 안 채우기
        if (d > .5 && M.lineOff) u = Math.min(u, Math.max(M.lineOff[tm] - .4 + (q.a[11] - 12) * .05, 53));
      } else {
        v += (vb - 34) * (d < .3 ? .36 : .42);
        if (t.press) u += t.press * 4;
        // 자기 진영에서는 가까운 상대를 골문 쪽에서 막는다
        const ux = X(tm, u), vy = Y(tm, v); let best = null, bd = d < .3 ? 121 : 72.25;
        for (const e of opp) { const dx = e.x - ux, dy = e.y - vy, dd = dx * dx + dy * dy; if (dd < bd && U(tm, e.x) < 64) { bd = dd; best = e; } }
        if (best) { const eu = U(tm, best.x), ev = V(tm, best.y), w = clamp((62 - eu) / 38, .25, .9) * (.72 + q.a[12] / 60); u += (Math.max(eu - 1.5, 3) - u) * w; v += (ev + (34 - ev) * .06 - v) * w; }
        if (tac.off === 0 && d < .2) u = Math.max(u, L);
        u = Math.max(u, 3);
      }
      q.jx += (r() - .5) * .9 - q.jx * .06; q.jy += (r() - .5) * .9 - q.jy * .06;
      q.tx = X(tm, clamp(u, 1, 103)) + q.jx; q.ty = clamp(Y(tm, clamp(v, 2, 66)) + q.jy, .5, 67.5);
    }
  }
  function chase() {                                                // 공 쫓기·압박
    const b = M.b;
    if (b.own) {
      const tm = 1 - b.own.tm, tac = T[tm].tac, ub = U(tm, b.x), lim = [96, 62, 44][tac.clo];
      // 가장 가까운 둘만 고른다.
      let first, second, d1 = Infinity, d2 = Infinity;
      for (const q of on(tm)) if (q.slot[0]) {
        const dist = hyp(q.x - b.x, q.y - b.y) - (q.t.press || 0) * 2;
        if (dist < d1) { second = first; d2 = d1; first = q; d1 = dist; }
        else if (dist < d2) { second = q; d2 = dist; }
      }
      const n = ub < 24 ? 2 : ub < lim ? 1 + (tac.clo === 0 && r() < .7 ? 1 : 0) : 0;
      for (let i = 0; i < n; i++) if ((i ? d2 : d1) < (i ? 13 : 26)) { const q = i ? second : first, gx = X(tm, 0); const gd = hyp(gx - b.x, 34 - b.y) || 1; const k = i ? 2.4 : .7; q.tx = b.x + (gx - b.x) / gd * k; q.ty = b.y + (34 - b.y) / gd * k; q.run = 1; }
      if (!n && d1 < 9) { const q = first; q.tx += (b.x - q.tx) * .3; q.ty += (b.y - q.ty) * .3; }
      const gk = gkOf(tm); if (gk && ub < 15 && hyp(b.x - gk.x, b.y - gk.y) < 8 && Math.abs(b.y - 34) < 14) { gk.tx = b.x; gk.ty = b.y; gk.run = 1; }
    } else if (!M.shot) {
      // 떨어지는 곳·굴러가는 앞쪽으로 양 팀에서 가까운 선수가 간다
      const s = b.high ? b.high : 1.0, px = clamp(b.x + b.vx * s * (b.high ? 1 : .8), 0, LX), py = clamp(b.y + b.vy * s * (b.high ? 1 : .8), 0, LY);
      for (let tm = 0; tm < 2; tm++) {
        const want = b.tgt && b.tgt.tm === tm && !b.tgt.off ? b.tgt : null; if (want) { want.tx = b.high ? px : clamp(b.x + b.vx * .7, 0, LX); want.ty = b.high ? py : clamp(b.y + b.vy * .7, 0, LY); want.run = 1; }
        let best = null, bd = 99; for (const q of on(tm)) { if (q === want || (q.slot[0] === 0 && U(tm, px) > 17)) continue; const d = hyp(q.x - px, q.y - py); if (d < bd) { bd = d; best = q; } }
        if (best && bd < (want ? 5 : 45)) { best.tx = px; best.ty = py; best.run = 1; }
      }
    }
  }
  function move() {
    for (const q of all()) {
      if (q.off) continue;
      const own = M.b.own === q, dx = q.tx - q.x, dy = q.ty - q.y, d = hyp(dx, dy);
      const top = (5.55 + q.a[14] * .125) * (.8 + .2 * fit(q)) * (own ? .86 : 1);
      let sp = q.stun > 0 ? .7 : q.run || own ? top : d > 9 ? top * .82 : Math.min(top * .7, d * .75 + .4);
      if (d < sp * DT) sp = d / DT;
      const wx = d ? dx / d * sp : 0, wy = d ? dy / d * sp : 0, k = .42 + q.a[14] * .008;
      q.vx += (wx - q.vx) * k; q.vy += (wy - q.vy) * k; q.x = clamp(q.x + q.vx * DT, -1, LX + 1); q.y = clamp(q.y + q.vy * DT, -1, LY + 1);
      if (q.stun > 0) q.stun -= DT;
      const v = hyp(q.vx, q.vy); q.cond = Math.max(28, q.cond - v * v * DT * .00052 * (T[q.tm].tac.clo === 0 && q.run ? 1.8 : 1) * (1.62 - q.a[15] * .042)); q.run = 0;
    }
    const f = M.ref; f.x += (M.b.x - 9 * M.dir[M.poss] - f.x) * .02; f.y += (M.b.y + (M.b.y > 34 ? -9 : 9) - f.y) * .02;
  }
  // ── 공 가진 선수의 판단 ─────────────────────
  const threat = (u, v) => { const d = hyp(LX - u, (v - 34) * 1.12); return .006 + .0016 * u / 10 + .30 * Math.exp(-d / 11.5); };
  const near = (q, tm) => { let bd = 99, bq = null; for (const e of on(tm)) { const d = hyp(e.x - q.x, e.y - q.y); if (d < bd) { bd = d; bq = e; } } return [bd, bq]; };
  function lane(tm, x0, y0, x1, y1, v) {                             // 상대가 끊을 가능성(0 안전 ~ 1)
    const L = hyp(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L; let risk = 0;
    for (const e of on(1 - tm)) {
      const px = e.x - x0, py = e.y - y0, s = clamp(px * ux + py * uy, 0, L), off = hyp(px - ux * s, py - uy * s), reach = 1.05 + (s / v) * 4.6;
      if (s > 1.5 && off < reach) risk = 1 - (1 - risk) * (1 - clamp(1 - off / reach, 0, 1) * (.42 + e.a[12] * .022));
    }
    return risk;
  }
  function xgAt(u, v, press, head) {
    const d = hyp(LX - u, v - 34), ang = Math.abs(Math.atan2(7.32 * (LX - u), (LX - u) ** 2 + (v - 34) ** 2 - 13.4)); const an = ang < 0 ? ang + Math.PI : ang;
    let x = 1 / (1 + Math.exp(1.17 + .108 * d - 1.3 * an)); x *= press < 1.4 ? .55 : press < 2.8 ? .78 : 1; if (head) x *= .5; return clamp(x, .004, .75);
  }
  function decide(q) {
    const tm = q.tm, team = T[tm], tac = team.tac, t = q.t, u = U(tm, q.x), v = V(tm, q.y), [pd, pe] = near(q, 1 - tm);
    const now = threat(u, v), wise = sk(q, 9), noise = (21 - wise) * .0032; const opts = [];
    const men = MEN[tac.men], fin = tac.fin, late = u > 66;
    const gd = hyp(LX - u, v - 34);
    if (gd < 33 && q.slot[0] !== 0) {
      const x = xgAt(u, v, pd, 0) * (.62 + sk(q, 4) * .034), long = gd > 20;
      let bl = 0; for (const e of on(1 - tm)) { const eu = U(tm, e.x); if (eu > u && hyp(e.x - q.x, e.y - q.y) < 9 && e.slot[0] !== 0) { const s = Math.abs((V(tm, e.y) - v) - (34 - v) * (eu - u) / (LX - u)); if (s < 1.6) bl++; } }
      opts.push(['shot', x * .68 * (bl ? .45 : 1) + (long ? -.059 + sk(q, 4) * .0011 : -.020) + (t.sho || 0) * .012 + (fin.includes(2) ? .022 : 0) - (fin.includes(3) && long ? .03 : 0), 0]);
    }
    const mates = on(tm), offl = M.lineOff ? M.lineOff[tm] : 105;
    const ub = u, sty = tac.pss;
    for (const m of mates) {
      if (m === q) continue;
      const lead = m.slot[0] === 0 ? 0 : .55, mx = clamp(m.x + m.vx * lead, 1, LX - 1), my = clamp(m.y + m.vy * lead, 1, LY - 1), d = hyp(mx - q.x, my - q.y); if (d < 4 || d > 58) continue;
      const mu = U(tm, mx), mv = V(tm, my), spd = clamp(9 + d * .42, 11, 21);
      let risk = lane(tm, q.x, q.y, mx, my, spd); const lofted = risk > .34 && d > 17; if (lofted) risk = clamp(.2 + d * .0085 - sk(q, 3) * .008 + (near(m, 1 - tm)[0] < 3 ? .16 : 0), .12, .75);
      const err = clamp((d * .0082 + (pd < 2 ? .06 : 0)) * (1.72 - sk(q, 3) * .066), 0, .4), ok = (1 - risk) * (1 - err); const [md] = near(m, 1 - tm);
      let val = threat(mu, mv) * (.76 + clamp(md, 0, 7) * .045); const gain = mu - ub;
      let s = ok * val - (1 - ok) * (.021 + .05 * (1 - u / 105)) + (gain > 0 ? gain * .00022 : gain * .00004) * (1 + men * 5 + (t.pas || 0) * .4);
      s += [d < 17 ? .006 : -.006, gain > 6 ? .006 : 0, d > 26 && gain > 10 ? .012 : -.001, 0][sty];
      if (m.slot[0] === 0) s -= .012 - (tac.gkd === 0 ? .003 : 0) + (u > 45 ? .03 : 0);
      if (mu > 74 && Math.abs(mv - 34) < 17 && gain > 8) s += fin.includes(5) ? .010 : .003;
      if (fin.includes(1) && (m.slot[0] === 1 || m.slot[0] === 3 || m.slot[0] === 4 || m.slot[0] === 6) && mu > 60) s += .007;
      if (tac.foc === 1 && mv < 23 || tac.foc === 3 && mv > 45 || tac.foc === 2 && Math.abs(mv - 34) < 12 || tac.foc === 4 && Math.abs(mv - 34) > 20) s += .005;
      if (m === M.prev) s -= .0045;
      opts.push([lofted ? 'loft' : 'pass', s, m, mx, my, spd]);
      // 뒷공간 스루패스
      if (mu > 46 && u > 34 && mu < offl + .8 && gain > 3 && m.slot[0] >= 7 && d < 34) {
        const tu = clamp(mu + 9 + m.a[14] * .3, 0, 98), tv = mv + (34 - mv) * .22, tx = X(tm, tu), ty = Y(tm, tv), rk = lane(tm, q.x, q.y, tx, ty, 15), gk = gkOf(1 - tm), kg = gk ? hyp(gk.x - tx, gk.y - ty) : 20;
        // 높은 라인을 깨는 침투는 빠른 전환일수록 유리하다.
        const other = T[1-tm].tac;
        const space = (1-other.lin)*.012 + MEN[other.men]*.077;
        const o2 = (1 - rk) * (.32 + sk(q, 8) * .014 + sk(q, 3) * .012) * (kg < 7 ? .45 : 1); opts.push(['thru', o2 * threat(tu, tv) * 1.02 + space * (tac.tem===0 ? 1.4 : 1) - (1 - o2) * .026 + (fin.includes(5) ? .011 : 0) + (t.pas || 0) * .004, m, tx, ty, 15.5]);
      }
    }
    // 측면 크로스
    if (u > 74 && Math.abs(v - 34) > 14 && q.slot[0] !== 0) { const box = mates.filter(m => m !== q && U(tm, m.x) > 86 && Math.abs(m.y - 34) < 14).length; if (box) opts.push(['cross', .014 + (1-tac.wid)*.014 + box * .009 + sk(q, 1) * .0017 + (t.cro || 0) * .012 + (fin.includes(0) ? .014 : 0) + (u > 88 ? .012 : 0), 0]); }
    // 몰고 가기
    { const free = clamp(pd / 7, 0, 1), dr = sk(q, 2), beat = pd > 5 ? .93 : clamp(.33 + (dr - (pe ? pe.a[5] : 10)) * .026 + (q.a[14] - (pe ? pe.a[14] : 10)) * .012, .1, .82), step = pd > 6 ? 7 : 5; const tu = clamp(u + step, 0, 100), tv = v + (34 - v) * (u > 80 ? .3 : .06);
      opts.push(['run', beat * threat(tu, tv) - (1 - beat) * (.02 + .05 * (1 - u / 105)) + free * .0065 + (t.dri || 0) * .007 + (fin.includes(4) && late ? .009 : 0) - (q.slot[0] === 0 ? .06 : 0), 0]); }
    if (pd < 3.2 && u < 34 || q.slot[0] === 0) opts.push(['clear', -.012 + (pd < 2.4 ? .013 : 0) + (tac.pss === 2 ? .006 : 0) - (t.pas || 0) * .008 + (q.slot[0] === 0 ? [-.004, .003, .02][tac.gkd] : 0), 0]);
    if (q.hold < .7 && pd > 4 && tac.tem !== 0) opts.push(['wait', now + (tac.tem === 2 ? .004 : -.002) - q.hold * .01, 0]);
    let b = opts[0], bs = -9; const cr = [1.35, 1, .75][tac.cre]; for (const x of opts) { const s = x[1] + r.g(0, noise * cr); if (s > bs) { bs = s; b = x; } }
    return b;
  }
  // ── 공 차기 ────────────────────────────────
  function kick(q, x, y, v, high) { const b = M.b, d = hyp(x - b.x, y - b.y) || 1; b.vx = (x - b.x) / d * v; b.vy = (y - b.y) / d * v; b.high = high ? d / v : 0; b.ft = b.high; b.own = null; b.last = q; b.free = .32; q.stun = .3; M.prev = q; }
  function pass(q, m, x, y, v, high, kind) {
    const b = M.b, d = hyp(x - q.x, y - q.y), [pd] = near(q, 1 - q.tm), sd = (.021 + (pd < 2 ? .028 : 0) + d * .00055) * (1.95 - sk(q, high ? 1 : 3) * .035 - sk(q, 6) * .03) * (high ? 1.5 : 1);
    const an = Math.atan2(y - q.y, x - q.x) + r.g(0, sd), len = d * (1 + r.g(0, sd * (high ? 1.4 : .8)));
    const tm = q.tm; T[tm].st.pa++; q.st.pa++;
    const offs = m && M.lineOff && kind !== 'throw' && U(tm, m.x) > Math.max(M.lineOff[tm] + .35, 52.5) && U(tm, m.x) > U(tm, q.x);
    kick(q, q.x + Math.cos(an) * len, q.y + Math.sin(an) * len, v, high); b.tgt = m; M.lastPass = { from: q, to: m, u: U(tm, q.x), kind, done: 0 };
    if (offs) { M.offs = m; } else M.offs = null;
  }
  function shoot(q, o = {}) {
    const tm = q.tm, op = 1 - tm, u = U(tm, q.x), v = V(tm, q.y), [pd] = near(q, op), gk = gkOf(op), team = T[tm];
    // 박스를 비운 수비와 밀집 수비에서 같은 거리의 슛도 질이 다르다.
    const opp = T[op].tac, risk = (1-opp.lin)*.255 + MEN[opp.men]*1.28 + (1-opp.clo)*.105;
    let x = o.pen ? .77 : o.fk ? .055 + sk(q, 4) * .0012 : xgAt(u, v, pd, o.head);
    if (!o.pen && !o.fk) x = clamp(x * (1 + risk * (pd < 1.4 ? .45 : 1)), .004, .85);
    // 평균 슈터와 골키퍼를 기준으로 기대 득점과 개인별 확률을 분리한다.
    if (!o.pen) x *= .69;
    const fin = o.pen ? (sk(q, 4) - 13) * .012 : 0, skill = o.head ? (sk(q, 0) * .7 + sk(q, 4) * .3) : (sk(q, 4) * .75 + sk(q, 6) * .15 + sk(q, 9) * .1);
    const kpr = gk && gk.slot[0] === 0 ? (sk(gk, 5) * .42 + sk(gk, 3) * .24 + sk(gk, 1) * .16 + sk(gk, 12) * .18) : 3;
    // 열세에서 집중력을 잃고 슛이나 선방에 실패할 확률을 조금 줄인다.
    const composure = 1 + .105 * focus(tm) - .055 * focus(op);
    const pg = o.pen ? clamp(x + fin - (kpr - 13) * .008, .5, .93) : clamp(x / .69 * (.185 + skill * .043) * (1.62 - kpr * .049) * composure, .002, .86);
    const gd = hyp(LX - u, v - 34); let pblk = 0;
    if (!o.pen) for (const e of on(op)) { if (e.slot[0] === 0) continue; const eu = U(tm, e.x), ev = V(tm, e.y); if (eu <= u) continue; const s = Math.abs(ev - (v + (34 - v) * (eu - u) / (LX - u))); if (s < 1.5) pblk = 1 - (1 - pblk) * (1 - .30 * (1 - s / 1.5) - (hyp(eu - u, ev - v) < 3 ? .1 : 0)); }
    if (o.fk) pblk = .24;
    const c = r(); let res; const pon = clamp(.223 + skill * .013 - gd * .004 + (o.head ? -.06 : 0) + (o.pen ? .5 : 0), .14, .95);
    if (c < pg) res = 'goal'; else if (r() < pblk * .82) res = 'block'; else res = r() < pon * (1 - pg) ? 'save' : r() < .045 ? 'post' : 'wide';
    team.st.sh++; team.st.xg += x; q.st.sh++; if (x > .28 && !o.pen) team.st.bc++;
    if (res === 'goal' || res === 'save') { team.st.ot++; q.st.ot++; }
    const lp = M.lastPass; let ast = null; if (lp && lp.to === q && M.t - (lp.t || 0) < 9 && lp.from.tm === tm && !o.pen && !o.fk) { ast = lp.from; ast.st.kp++; add(ast, .1 + x * .5); }
    const side = r() < .5 ? -1 : 1, off = res === 'goal' ? side * (1.2 + r() * 2.2) : res === 'save' ? side * r() * 2.6 : res === 'post' ? side * 3.7 : side * (4.6 + r() * (gd > 20 ? 7 : 4));
    const h = res === 'wide' && r() < .45 ? 3.4 : .4 + r() * 1.6, sp = o.head ? 15 : 22 + sk(q, 16) * .3, b = M.b;
    let tx = X(tm, LX + (res === 'save' ? -.6 : 1.2)), ty = Y(tm, 34 + off); if (res === 'block') { const k = clamp(4 / gd, .1, .5); tx = q.x + (tx - q.x) * k; ty = q.y + (ty - q.y) * k; }
    const d = hyp(tx - b.x, ty - b.y) || 1; b.vx = (tx - b.x) / d * sp; b.vy = (ty - b.y) / d * sp; b.own = null; b.last = q; b.high = 0; b.tgt = null; q.stun = .5;
    M.shot = { q, tm, res, left: d / sp, xg: x, ast, h, o, off }; M.lastShot = M.t;
    say('shot', tm, q, { res, xg: x, head: !!o.head, gd, pen: !!o.pen, fk: !!o.fk, ast: ast ? last(ast.p) : '' });
    if (gk && res !== 'block') { gk.tx = X(op, 1); gk.ty = clamp(ty, 30.6, 37.4); gk.run = 1; }
  }
  function endShot() {
    const s = M.shot, q = s.q, tm = s.tm, op = 1 - tm, gk = gkOf(op), b = M.b; M.shot = null; b.vx *= .1; b.vy *= .1;
    if (s.res === 'goal') {
      M.goalAt = { x: b.x, y: b.y, z: b.z }; T[tm].g++; T[op].conceded = M.t; q.st.g++; add(q, s.o.pen ? .85 : 1.15); if (s.ast) { s.ast.st.as++; add(s.ast, .7); } if (gk) add(gk, -.28); for (const e of on(op)) if (e.slot[0] && e.slot[0] < 5) add(e, -.13); for (const e of on(tm)) add(e, .06);
      say('goal', tm, q, { as: s.ast ? last(s.ast.p) : '', asp: s.ast ? s.ast.p.id : -1, pen: !!s.o.pen, head: !!s.o.head, sc: [T[0].g, T[1].g] }); dead('kick', op, 52.5, 34, 34); M.brk = true; return;
    }
    if (s.res === 'save') {
      T[op].st.sv++; if (gk) { gk.st.sv++; add(gk, .09 + s.xg * 1.3); }
      say('save', op, gk, { sh: last(q.p) }); add(q, .05);
      if (r() < .48) { give(gk); gk.hold = -1.6; } else if (r() < .55) corner(tm, V(tm, b.y)); else { b.own = null; b.vx = -M.dir[tm] * (4 + r() * 6); b.vy = (r() - .5) * 14; b.free = .1; }
    } else if (s.res === 'block') { say('block', op, null, { sh: last(q.p) }); if (r() < .43) corner(tm, V(tm, b.y)); else { b.vx = -M.dir[tm] * (r() * 8 - 1); b.vy = (r() - .5) * 14; b.free = .1; } }
    else if (s.res === 'post') { say('post', tm, q); add(q, .06); b.vx = -M.dir[tm] * (5 + r() * 7); b.vy = (r() - .5) * 12; b.free = .1; }
    else { say('wide', tm, q, { over: s.h > 2.5 }); add(q, -.05); dead('gk', op, X(op, 5.5), 34 + (r() < .5 ? -6 : 6), 24); }
  }
  // ── 멈춘 공 ────────────────────────────────
  function dead(kind, tm, x, y, wait, q = null) {
    const b = M.b; b.own = null; b.vx = b.vy = 0; b.x = clamp(x, .4, LX - .4); b.y = clamp(y, .4, LY - .4); b.z = 0; b.high = 0; b.tgt = null; M.shot = null; M.offs = null; M.lastPass = null;
    const slow = T[tm].tac.tim === 0 && T[tm].g > T[1 - tm].g ? 1.35 : 1; M.dead = { kind, tm, left: wait * slow, q }; M.poss = tm; M.brk = true; if (M.pend) M.pend();
  }
  const corner = (tm, v) => { T[tm].st.co++; say('corner', tm, null); dead('corner', tm, X(tm, 104.5), Y(tm, v < 34 ? .6 : 67.4), 21); };
  function give(q) { const b = M.b; b.own = q; b.vx = b.vy = 0; b.high = 0; b.tgt = null; q.hold = 0; q.act = 0; if (M.poss !== q.tm) { M.poss = q.tm; M.prev = null; } }
  function taker(tm, kind) { const ord = T[tm].sp[kind]; const pool = on(tm).filter(q => q.slot[0] !== 0); if (ord) for (const id of ord) { const q = pool.find(e => e.p.id === id); if (q) return q; } const k = kind === 'pen' ? q => q.a[4] * 1.2 + q.a[9] : kind === 'cor' ? q => q.a[1] * 1.4 + q.a[6] : q => q.a[4] * .8 + q.a[6] + q.a[3] * .4; return pool.sort((a, b) => k(b) - k(a))[0]; }
  function setPieces() {                                             // 멈춘 동안 자리 잡기
    const d = M.dead, tm = d.tm, op = 1 - tm;
    if (d.kind === 'kick') { for (const s of [0, 1]) for (const q of on(s)) { const u = POS[q.slot[0]][2]; q.tx = X(s, q.slot[0] === 0 ? 3 : 12 + u * 38); q.ty = Y(s, 34 + (q.slot[1] - .5) * 60); } const q = on(tm).slice().sort((a, b) => POS[b.slot[0]][2] - POS[a.slot[0]][2])[0]; if (q) { d.q = q; q.tx = 52.5; q.ty = 34; } return; }
    if (d.kind === 'pen') { for (const q of all()) if (!q.off) { q.tx = X(tm, 85 - (q.i % 5) * 1.2); q.ty = 14 + (q.i * 4.1 + q.tm * 2) % 42; } const gk = gkOf(op); if (gk) { gk.tx = X(op, .4); gk.ty = 34; } d.q = d.q || taker(tm, 'pen'); d.q.tx = X(tm, 92); d.q.ty = 34; return; }
    shape(0); shape(1);
    if (d.kind === 'corner' || d.kind === 'fkc') {
      d.q = d.q || taker(tm, d.kind === 'corner' ? 'cor' : 'fk'); let k = 0; const big = on(tm).filter(q => q !== d.q && q.slot[0] !== 0).sort((a, b) => b.a[0] - a.a[0]);
      const ay = [30, 38, 34, 27, 41, 34], ax = [98, 97, 94, 93, 92, 88]; for (const q of big.slice(0, 6)) { q.tx = X(tm, ax[k]); q.ty = Y(tm, ay[k]); k++; }
      let j = 0; for (const e of on(op)) { if (e.slot[0] === 0) { e.tx = X(op, 1.2); e.ty = 34; continue; } if (j < 8) { e.tx = X(tm, (ax[j] || 96) + 1.6); e.ty = Y(tm, (ay[j] || 26 + j * 2.4) + .6); j++; } }
    }
    if (d.kind === 'fk') { const v = 4; let j = 0; for (const e of on(op).filter(e => e.slot[0] !== 0).sort((a, b) => hyp(a.x - M.b.x, a.y - M.b.y) - hyp(b.x - M.b.x, b.y - M.b.y)).slice(0, v)) { const g = hyp(X(tm, LX) - M.b.x, 34 - M.b.y); e.tx = M.b.x + (X(tm, LX) - M.b.x) / g * 9.2; e.ty = M.b.y + (34 - M.b.y) / g * 9.2 + (j++ - 1.5) * .8; } d.q = d.q || taker(tm, 'fk'); }
    if (d.kind === 'gk') d.q = gkOf(tm);
    if (!d.q || d.q.off) { let bd = 999; for (const q of on(tm)) { if (q.slot[0] === 0 && d.kind !== 'free') continue; const x = hyp(q.x - M.b.x, q.y - M.b.y) + (d.kind === 'throw' && (q.slot[1] > .25 && q.slot[1] < .75) ? 14 : 0); if (x < bd) { bd = x; d.q = q; } } }
    if (d.q) { d.q.tx = M.b.x; d.q.ty = M.b.y; d.q.run = 1; }
  }
  function restart() {
    const d = M.dead, tm = d.tm, q = d.q || gkOf(tm); M.dead = null; if (!q) return; q.x = M.b.x; q.y = M.b.y; M.poss = tm; M.brk = false;
    if (d.kind === 'pen') return shoot(q, { pen: 1 });
    if (d.kind === 'fk') { if (r() < .62) return shoot(q, { fk: 1 }); return cross(q, 1); }
    if (d.kind === 'corner' || d.kind === 'fkc') { if (d.kind === 'corner' && r() < .14) { const m = nearest(tm, q); if (m) return pass(q, m, m.x, m.y, 12, 0, 'pass'); } return cross(q, 1); }
    if (d.kind === 'gk') { const g = T[tm].tac.gkd; if (r() < [.12, .5, .9][g]) return clear(q); const m = on(tm).filter(e => e !== q && U(tm, e.x) < 42).sort((a, b) => near(b, 1 - tm)[0] - near(a, 1 - tm)[0])[0]; if (m) return pass(q, m, m.x, m.y, 14, 0, 'pass'); return clear(q); }
    if (d.kind === 'kick') { const m = nearest(tm, q, 1); if (m) return pass(q, m, m.x, m.y, 12, 0, 'pass'); }
    if (d.kind === 'throw') { const ms = on(tm).filter(e => e !== q && hyp(e.x - q.x, e.y - q.y) < 24); const m = ms.length ? ms.sort((a, b) => (near(b, 1 - tm)[0] + U(tm, b.x) * .05) - (near(a, 1 - tm)[0] + U(tm, a.x) * .05))[0] : nearest(tm, q); if (m) return pass(q, m, m.x, m.y, 11, 0, 'throw'); }
    give(q);
  }
  const nearest = (tm, q, back) => on(tm).filter(e => e !== q && e.slot[0] !== 0 && (!back || U(tm, e.x) < 51)).sort((a, b) => hyp(a.x - q.x, a.y - q.y) - hyp(b.x - q.x, b.y - q.y))[0];
  function cross(q, set) {
    const tm = q.tm, ms = on(tm).filter(m => m !== q && U(tm, m.x) > 84 && Math.abs(m.y - 34) < 15); T[tm].st.cr++; q.st.cr++;
    const m = ms.length ? r.wpick(ms, m => 1 + m.a[0] * .12 + m.a[11] * .08) : null, x = m ? m.x : X(tm, 95), y = m ? m.y : 34; if (!set) say('cross', tm, q); pass(q, m, x, y, 18, 1, set ? 'set' : 'cross');
  }
  const clear = q => { const tm = q.tm, u = clamp(U(tm, q.x) + 34 + r() * 22, 40, 92), m = on(tm).filter(e => U(tm, e.x) > 45).sort((a, b) => b.a[0] - a.a[0])[0]; T[tm].st.cl++; pass(q, m || null, X(tm, u), clamp(q.y + (r() - .5) * 34, 6, 62), 20, 1, 'clear'); };
  function foul(e, q) {                                              // e 가 q 를 넘어뜨렸다
    const tm = q.tm, op = e.tm, u = U(tm, q.x), v = V(tm, q.y); T[op].st.fo++; e.st.fo++; add(e, -.08); q.stun = 1.2;
    const box = u > 88.5 && Math.abs(v - 34) < 20.1; let card = '';
    const c = r(), hot = (.129 + e.a[7] * .0045 + [-.05, 0, .06][T[op].tac.tak] + (u > 72 ? .05 : 0)) * (e.y1 ? .23 : 1);
    if (c < .0028 + (T[op].tac.tak === 2 ? .003 : 0)) card = 'r'; else if (c < hot) card = e.y1 ? 'y2' : 'y';
    if (card) { if (card === 'y') { e.y1 = 1; T[op].st.y++; add(e, -.25); } else { e.off = true; captain(op); cache[op] = null; e.red = 1; e.to = minute(M); T[op].st.r++; if (card === 'y2') T[op].st.y++; add(e, -1.5); } }
    say(card ? (card === 'y' ? 'yellow' : 'red') : 'foul', op, e, { on: last(q.p), y2: card === 'y2' });
    if (r() < .006 + q.p.hi * .0004) hurt(q);
    if (box) { say('pen', tm, q); dead('pen', tm, X(tm, 94), 34, 48); }
    else if (u > 77 && Math.abs(v - 34) < 19) dead('fk', tm, q.x, q.y, 32); else if (u > 62) dead('fkc', tm, q.x, q.y, 24); else dead('free', tm, q.x, q.y, 16 + r() * 14);
  }
  function hurt(q) { if (q.hurt || q.off) return; q.hurt = 1; q.cond = Math.min(q.cond, 45); say('injury', q.tm, q); M.brk = true; }
  function duel() {                                                 // 공 가진 선수에게 붙은 상대
    const b = M.b, q = b.own, tm = q.tm, tac = T[1 - tm].tac;
    for (const e of on(1 - tm)) {
      if (e.stun > 0) continue; const d = hyp(e.x - q.x, e.y - q.y); if (d > 1.65) continue;
      if (q.slot[0] === 0 && U(tm, q.x) < 17) continue;
      const deep = U(tm, q.x) > 72 ? 1 : 0; if (r() > .30 + deep * .26 + [-.07, 0, .06][tac.tak]) continue;
      const at = sk(e, 5) * .56 + sk(e, 12) * .14 + sk(e, 16) * .14 + sk(e, 9) * .16, df = sk(q, 2) * .42 + sk(q, 6) * .26 + sk(q, 16) * .14 + sk(q, 14) * .18; e.st.tl++;
      const pw = clamp(.43 + deep * .15 + (at - df) * .030, .1, .78), pf = clamp(.039 + (e.a[7] - 10) * .0045 + (12 - e.a[5]) * .005 + [-.045, 0, .05][tac.tak], .015, .3) * (U(tm, q.x) > 88 ? .11 : 1);
      const c = r(); if (c < pf) return foul(e, q);
      if (c < pf + pw * (1 - pf)) { e.st.ta++; T[1 - tm].st.ta++; add(e, .032); add(q, -.03); q.stun = .8; if (r() < .7) give(e); else { b.own = null; b.vx = (r() - .5) * 9; b.vy = (r() - .5) * 9; b.free = .15; b.last = e; } return; }
      e.stun = .9 + r() * .5; if (r() < .35) { q.st.dr++; add(q, .035); }
    }
  }
  function ballPhase() {
    const b = M.b;
    if (M.shot) { const dt = Math.min(DT, M.shot.left); b.x += b.vx * dt; b.y += b.vy * dt; M.shot.left -= DT; b.z = M.shot.h * .7; if (M.shot.left <= 0) endShot(); return; }
    if (b.own) {
      const q = b.own; q.hold += DT; const d = hyp(q.vx, q.vy) || 1; b.x = q.x + q.vx / d * .6; b.y = q.y + q.vy / d * .6; b.z = 0;
      T[q.tm].st.pos += DT; const u = U(q.tm, b.x); T[q.tm].st.zone[u < 35 ? 0 : u < 70 ? 1 : 2] += DT; if (u > 66) T[q.tm].st.third[V(q.tm, b.y) < 22.7 ? 0 : V(q.tm, b.y) < 45.3 ? 1 : 2] += DT;
      if (b.x < 0 || b.x > LX || b.y < 0 || b.y > LY) return outBall(q);
      duel(); if (M.dead || b.own !== q) return;
      q.act -= DT; if (q.act > 0) { return; }
      const o = decide(q), tac = T[q.tm].tac;
      if (o[0] === 'shot') return shoot(q); if (o[0] === 'cross') return cross(q); if (o[0] === 'clear') return clear(q);
      if (o[0] === 'pass' || o[0] === 'thru') return pass(q, o[2], o[3], o[4], o[5], 0, o[0]); if (o[0] === 'loft') return pass(q, o[2], o[3], o[4], 18, 1, 'loft');
      if (o[0] === 'run') { const u0 = U(q.tm, q.x), v0 = V(q.tm, q.y); let tu = u0 + 8, tv = v0 + (34 - v0) * (u0 > 78 ? .35 : q.t.wide < 0 ? .22 : .04); const [pd, pe] = near(q, 1 - q.tm); if (pe && pd < 5) { const s = V(q.tm, pe.y) > v0 ? -1 : 1; tv += s * 4; } q.tx = X(q.tm, clamp(tu, 0, 103)); q.ty = Y(q.tm, clamp(tv, 1.5, 66.5)); q.keep = 1; }
      q.act = [.8, 1.05, 1.35][tac.tem] * (1.25 - q.a[9] * .02); return;
    }
    // 날아가거나 구르는 공
    b.free -= DT; b.x += b.vx * DT; b.y += b.vy * DT;
    if (b.high > 0) { b.high -= DT; const k = 1 - b.high / b.ft; b.z = Math.sin(Math.PI * clamp(k, 0, 1)) * Math.min(9, b.ft * 3.2); if (b.high <= 0) { b.high = 0; return aerial(); } if (b.x < -1 || b.x > LX + 1 || b.y < -1 || b.y > LY + 1) return outBall(b.last); return; }
    b.z = 0; const f = Math.pow(.86, DT * 4 * .62); b.vx *= f; b.vy *= f;
    if (b.x < 0 || b.x > LX || b.y < 0 || b.y > LY) return outBall(b.last);
    if (b.free > 0) return;
    const sp = hyp(b.vx, b.vy); let best = null, bd = 9;
    for (const q of all()) {
      if (q.off || q.stun > 0) continue; const seg = segD(q.x, q.y, b.x - b.vx * DT, b.y - b.vy * DT, b.x, b.y), mine = b.tgt === q, same = b.last && q.tm === b.last.tm;
      const reach = mine ? 1.7 : same ? 1.0 : 1.15; if (seg > reach) continue;
      if (!mine && !same && sp > 7 && r() > .30 + q.a[12] * .012 + q.a[9] * .006 + (U(q.tm, q.x) < 32 ? .14 : 0)) continue; if (same && !mine && sp > 7 && b.tgt) continue;
      const s = seg - (mine ? .5 : 0); if (s < bd) { bd = s; best = q; }
    }
    if (best) control(best, sp);
  }
  const segD = (px, py, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, t = L ? clamp(((px - x0) * dx + (py - y0) * dy) / L, 0, 1) : 0; return hyp(px - x0 - dx * t, py - y0 - dy * t); };
  function control(q, sp) {
    const b = M.b, lp = M.lastPass, tm = q.tm;
    if (M.offs && M.offs === q) { M.offs = null; if (r() < .93) { T[tm].st.of++; say('offside', tm, q); return dead('free', 1 - tm, q.x, q.y, 12); } }
    if (lp && !lp.done) { lp.done = 1; lp.t = M.t; if (lp.from.tm === tm) { T[tm].st.pc++; lp.from.st.pc++; add(lp.from, .004); lp.to = q; if (lp.kind === 'thru') add(lp.from, .04); } else { q.st.in++; T[tm].st.ta++; add(q, .02); add(lp.from, -.018); } }
    if (r() < clamp((sp - 8) * .012 * (1.5 - sk(q, 6) * .06), 0, .2)) { b.vx *= .25; b.vy *= .25; b.free = .15; b.tgt = null; b.last = q; q.stun = .25; return; }
    give(q); q.act = [.8, 1.15, 1.6][T[tm].tac.tem] + (20 - q.a[6]) * .025;
    const u = U(tm, q.x); if (u > 93 && r() < .22 + q.a[9] * .012 && Math.abs(V(tm, q.y) - 34) < 13 && q.slot[0] !== 0) return shoot(q);
  }
  function aerial() {
    const b = M.b, lp = M.lastPass; let c = all().filter(q => !q.off && q.stun <= .1 && hyp(q.x - b.x, q.y - b.y) < 3.1);
    b.vx *= .35; b.vy *= .35; b.free = 0; if (!c.length) return;
    const tm0 = lp ? lp.from.tm : 0, gk = c.find(q => q.slot[0] === 0 && U(q.tm, b.x) < 13);
    if (gk && gk.tm !== tm0 && r() < .36 + sk(gk, 0) * .022) { if (lp) lp.done = 1; add(gk, .05); say('claim', gk.tm, gk); give(gk); gk.hold = -1.2; return; }
    const w = r.wpick(c, q => Math.exp((sk(q, 0) * .55 + sk(q, 16) * .2 + sk(q, 12) * .12 + sk(q, 11) * .06) * .30 - hyp(q.x - b.x, q.y - b.y) * .45 + (q === b.tgt ? .35 : 0) + (q.tm !== tm0 && U(q.tm, b.x) < 30 ? .62 : 0))), tm = w.tm, u = U(tm, b.x), v = V(tm, b.y); w.st.hd++; add(w, .012);
    if (M.offs === w) { M.offs = null; T[tm].st.of++; say('offside', tm, w); return dead('free', 1 - tm, w.x, w.y, 12); }
    if (lp && !lp.done) { lp.done = 1; lp.t = M.t; if (lp.from.tm === tm) { T[tm].st.pc++; lp.from.st.pc++; lp.to = w; } }
    if (u > 90 && Math.abs(v - 34) < 11 && tm === tm0) { w.x = b.x; w.y = b.y; if (r() < .80) return shoot(w, { head: r() < .72 }); }
    if (U(tm, b.x) < 24 && r() < .72) { const out = r() < .234; if (out) return corner(1 - tm, V(1 - tm, b.y)); T[tm].st.cl++; kick(w, X(tm, 30 + r() * 20), clamp(b.y + (r() - .5) * 40, 3, 65), 15, r() < .5); b.tgt = null; M.lastPass = null; return; }
    if (r() < .55 + sk(w, 6) * .015) { give(w); w.act = .3; } else { b.own = null; b.vx = (r() - .5) * 11; b.vy = (r() - .5) * 11; b.last = w; b.free = .1; }
  }
  function outBall(q) {
    const b = M.b, tm = q ? q.tm : M.poss, op = 1 - tm; if (M.lastPass && !M.lastPass.done && q) add(q, -.02);
    if (b.y <= 0 || b.y >= LY) return dead('throw', op, clamp(b.x, 1, LX - 1), b.y <= 0 ? .4 : LY - .4, 10 + r() * 9);
    const u = U(tm, b.x); if (u <= 0) return corner(op, V(op, b.y)); return dead('gk', op, X(op, 5.5), b.y < 34 ? 28 : 40, 22);
  }
  // ── 감독 손길 ──────────────────────────────
  function sub(tm, outQ, inP, slot) {
    const t = T[tm], i = t.u.indexOf(outQ); if (i < 0 || outQ.off || !t.bench.includes(inP) || t.used >= 5) return null; const q = unit(inP, slot || outQ.slot, outQ.i); q.tm = tm; q.x = outQ.x; q.y = outQ.y; q.tx = q.x; q.ty = q.y; q.from = minute(M); outQ.to = q.from; q.jx = q.jy = 0;
    t.u[i] = q; captain(tm); roster = null; cache[tm] = null; t.out.push(outQ); t.bench = t.bench.filter(p => p !== inP); t.used++; if (M.b.own === outQ) M.b.own = null; if (M.dead && M.dead.q === outQ) M.dead.q = null; if (M.prev === outQ) M.prev = null; say('sub', tm, q, { out: last(outQ.p), op: outQ.p.id }); return q;
  }
  const NEED = q => { const p = q.slot[0]; return p; };
  function aiBench(tm) {
    const t = T[tm], m = M.min; if (!t.ai || t.used >= 5) return;
    const bad = t.u.filter(q => q.hurt && !q.off); for (const q of bad) swapFor(t, tm, q);
    if (m < 58 || M.t < (t.nextSub || 0)) return; t.nextSub = M.t + 60 * r.int(5, 11); const wantOut = t.u.filter(q => !q.off && q.slot[0] !== 0 && q.from === 0).sort((a, b) => (a.cond + a.rt * 6 + (a.y1 ? -5 : 0)) - (b.cond + b.rt * 6 + (b.y1 ? -5 : 0))); let n = r.int(1, 2); for (const q of wantOut) { if (!n) break; if (swapFor(t, tm, q)) n--; }
    const diff = t.g - T[1 - tm].g; if (m > 62) t.tac.men = diff < 0 ? (m > 80 ? 0 : 1) : diff > 0 ? (m > 78 ? 5 : 4) : t.tac.men;
  }
  function swapFor(t, tm, q) { const pos = NEED(q); let b = null, bs = pos === 0 ? 0 : 20; for (const p of t.bench) { const s = rateAt(p, pos) * (.7 + .3 * p.cond / 100); if (s > bs) { bs = s; b = p; } } return b ? sub(tm, q, b) : null; }
  function step() {
    if (M.over) return; M.t += DT; M.min = minute(M); if (r() < .0000045 * (M.half > 2 ? 2 : 1)) { const c = all().filter(q => !q.off && q.slot[0]); const q = r.wpick(c, q => 1 + q.p.hi * .2 + (100 - q.cond) * .06); hurt(q); }
    if (M.dead) { const d = M.dead; d.left -= DT; setPieces(); move(); if (d.left <= 0 && (!d.q || hyp(d.q.x - M.b.x, d.q.y - M.b.y) < 1.6 || d.left < -8)) restart(); }
    else { M.lineOff = [offLine(0), offLine(1)]; const own = M.b.own, kx = own && own.keep ? [own.tx, own.ty] : null; shape(0); shape(1); chase(); if (own && kx) { own.tx = kx[0]; own.ty = kx[1]; } else if (own) { own.tx = own.x + M.dir[own.tm] * 2; own.ty = own.y; } move(); if (own) own.keep = own.act > .02 ? own.keep : 0; ballPhase(); }
    if (M.dead && Math.floor(M.t / 30) !== M.tick) { M.tick = Math.floor(M.t / 30); aiBench(0); aiBench(1); }
    clock();
  }
  function offLine(tm) { let a = 0, b = 0; for (const e of on(1 - tm)) { const u = U(tm, e.x); if (u > a) { b = a; a = u; } else if (u > b) b = u; } return Math.max(b, U(tm, M.b.x)); }
  function clock() {
    const len = M.half < 3 ? 45 : 15, base = halfStart(M.half); if (M.t - base >= len * 60 && !M.add[M.half - 1]) { let n = M.half === 1 ? 1 : 2; for (const e of M.ev) if (e.half === M.half) { n += e.type === 'goal' ? .5 : e.type === 'sub' ? .25 : e.type === 'injury' ? 1 : e.type === 'red' ? .6 : 0; } M.add[M.half - 1] = clamp(Math.round(n), 1, 9); say('added', -1, null, { n: M.add[M.half - 1] }); }
    if (M.add[M.half - 1] && M.t - base >= (len + M.add[M.half - 1]) * 60 && !M.shot && !(M.dead && M.dead.kind === 'pen')) endHalf();
  }
  function endHalf() {
    const h = M.half; M.shot = null; const tied = M.agg ? M.agg[0] + T[0].g === M.agg[1] + T[1].g : T[0].g === T[1].g;
    if (h === 1) { say('ht', -1, null); M.mode = 'ht'; } else if (h === 2) { if (M.ko && tied) { say('ft90', -1, null); M.mode = 'et'; } else return finish(); } else if (h === 3) M.mode = 'et2'; else { if (tied) shootout(); return finish(); }
    M.half++; M.t = halfStart(M.half); M.min = minute(M); M.dir = [M.dir[1], M.dir[0]]; for (const q of all()) q.cond = Math.min(100, q.cond + (h === 1 ? 4.5 : 1.5)); place(M.half % 2 === 0 ? 1 : 0);
  }
  function place(tm) { dead('kick', tm, 52.5, 34, 3); setPieces(); for (const q of all()) if (!q.off) { q.x = q.tx; q.y = q.ty; q.vx = q.vy = 0; } M.brk = true; }
  function shootout() {
    const s = [0, 0], log = [], ord = [0, 1].map(tm => on(tm).slice().sort((a, b) => b.a[4] + b.a[9] - a.a[4] - a.a[9])); for (let i = 0; i < 30; i++) for (const tm of [0, 1]) { const q = ord[tm][i % ord[tm].length], gk = gkOf(1 - tm), ok = r() < clamp(.76 + (q.a[4] - 13) * .012 - ((gk ? gk.a[5] : 5) - 13) * .01, .45, .93); if (ok) s[tm]++; log.push([tm, last(q.p), ok]); const left = [Math.max(0, 5 - i - 1), Math.max(0, 5 - i - (tm ? 1 : 0))]; if (i < 5 ? (s[0] > s[1] + left[1] || s[1] > s[0] + left[0]) : (tm === 1 && s[0] !== s[1])) { M.pens = { s, log }; say('pens', -1, null, { s: s.slice() }); return; } }
    s[0]++; M.pens = { s, log };
  }
  function finish() {
    if (M.over) return; M.over = true; M.mode = 'ft'; const d = T[0].g - T[1].g;
    for (const tm of [0, 1]) { const w = tm ? -d : d, cs = T[1 - tm].g === 0; for (const q of T[tm].u.concat(T[tm].out)) { if (!q.off && T[tm].u.includes(q)) q.to = minute(M); add(q, (w > 0 ? .18 : w < 0 ? -.16 : 0) + (cs && q.slot[0] < 5 && q.to - q.from > 60 ? .4 : 0)); q.rt = Math.round(clamp(q.rt + r.g(0, .22), 4, 10) * 10) / 10; } }
    say('ft', -1, null);
  }
  for (const q of all()) { q.jx = q.jy = 0; } place(0); M.kick0 = 0;
  M.step = step; M.sub = sub; M.all = all; M.on = on; M.hurt = hurt; M.bestSub = (tm, q) => swapFor(T[tm], tm, q);
  M.swap = (tm, i, j) => { const a = T[tm].u[i], b = T[tm].u[j], s = a.slot; T[tm].u[i] = remap(a, b.slot); T[tm].u[j] = remap(b, s); };
  M.reslot = (tm, i, slot) => { T[tm].u[i] = remap(T[tm].u[i], slot); };
  function remap(q, slot) { roster = null; cache[0] = cache[1] = null; const n = unit(q.p, slot, q.i); for (const k of ['x','y','vx','vy','cond','stun','y1','off','jx','jy','rt','st','from','to','hurt','red','tm']) n[k] = q[k]; n.tx = q.x; n.ty = q.y; if (M.b.own === q) { M.b.own = n; n.act = 0; n.hold = 0; } if (M.b.tgt === q) M.b.tgt = n; if (M.b.last === q) M.b.last = n; if (M.prev === q) M.prev = n; if (M.dead && M.dead.q === q) M.dead.q = null; M.lastPass = null; return n; }
  return M;
}
export const halfStart = h => h === 1 ? 0 : h === 2 ? 45 * 60 : h === 3 ? 90 * 60 : 105 * 60;
export function minute(M) { return Math.min(Math.floor(M.t / 60) + 1, 130); }
export function clockText(M, t = M.t, h = M.half) { const base = [0, 45, 90, 105][h - 1], end = [45, 90, 105, 120][h - 1], m = Math.floor(t / 60), s = Math.floor(t % 60), p = n => String(n).padStart(2, '0'); return m >= end ? end + '+' + (m - end) + ':' + p(s) : p(m) + ':' + p(s); }
export function runAll(M) { let n = 0; while (!M.over && n++ < 60000) M.step(); return M; }
