// 빨리 넘기기: 어느 경기를 직접 지휘하고 어느 편지에서 멈출지, 나머지 경기는 내 전술 그대로 22명 엔진으로 치른다
import { wrap, side, settle, myFx } from './day.js';
import { comp, agg } from './comps.js';
import { lineup, squad, canPlay } from './world.js';
import { rateAt } from './player.js';
import { createMatch, runAll } from './engine.js';
import { fromEngine } from './quick.js';
export const urgent = m => !!(m.req && !m.dn || m.win || m.t === 'board' || m.t === 'job' && !m.jb);
// 직접 지휘할 만한 경기인가 → 까닭 한마디(아니면 '')
export function big(S, f) {
  if (f.c === 'FR') return ''; const me = S.me.club, K = comp(S, f.c), op = S.C[f.h === me ? f.a : f.h]; if (!K) return '';
  if (f.rd >= 90) return K.id[0] === 'C' ? (/결승|8강/.test(f.lb || '') ? K.n + ' ' + f.lb : '') : (f.lb || K.n);
  if (K.t !== 'lg') return ''; const L = myFx(S).filter(x => x.c === f.c); if (L[0] === f) return '시즌 첫 경기'; if (L[L.length - 1] === f) return '시즌 마지막 경기';
  const top = Object.keys(K.tb).map(Number).filter(c => c !== me).sort((a, b) => S.C[b].rep - S.C[a].rep).slice(0, 3); return f.h === me && top.includes(op.id) ? '강팀과 맞대결' : '';
}
// 지친 선수와 빈자리만 바꿔 치르고, 짜 둔 명단은 그대로 돌려놓는다
export function playMine(S, f) {
  const T = S.T, xi0 = T.xi, be0 = T.be, L = lineup(S, T), ps = squad(S, S.me.club).filter(p => canPlay(S, p, S.me.club) && !p.rs), xi = L.xi.map(p => p && p.cond >= 66 ? p : null), used = new Set(xi.filter(Boolean));
  xi.forEach((p, i) => { if (p) return; const v = q => rateAt(q, T.sl[i][0]) * (.45 + .55 * q.cond / 100), b = ps.filter(q => !used.has(q)).sort((a, c) => v(c) - v(a))[0]; if (b) { xi[i] = b; used.add(b); } });
  const rest = ps.filter(p => !used.has(p)).sort((a, b) => b.ca - a.ca), gk = rest.find(p => p.m === 0); T.xi = xi.map(p => p ? p.id : -1); T.be = (gk ? [gk] : []).concat(rest.filter(p => p.m !== 0)).slice(0, 9).map(p => p.id);
  try { wrap(S, r => { const H = side(S, r, f.h, f), W = side(S, r, f.a, f), M = runAll(createMatch(r, H, W, { ko: !!f.k, agg: agg(S, f), neutral: f.n })); T.xi = xi0; T.be = be0; settle(S, r, f, fromEngine(r, M)); }); } finally { T.xi = xi0; T.be = be0; }
}
