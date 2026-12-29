// 이적 시장: 값·관심·제안·협상·임대·스카우트·AI 구단끼리의 거래.
import { value, wageFor, age, full, last, nice, dateOf, prof, stars, rateAt, newPlayer } from './player.js';
import { STATUS } from '../data/football.js';
import { clamp } from './rng.js';
import { plus, squad, my, wages, level, join, numbers, seasonEnd, caBase, budgetFor } from './world.js';
import { mail, money, news, eur, jo, dstr } from './money.js';
import { staffLv, staffOf } from './people.js';
export const windowOpen = d => { const x = dateOf(d), m = x.getUTCMonth(); return m === 6 || m === 7 || m === 0; };
export const nextWindow = d => { let k = d; while (!windowOpen(k)) k++; return k; };
export const val = (S, p) => value(p, S.day, p.c >= 0 ? S.C[p.c].rep : 45);
const imp = (S, p) => { const s = squad(S, p.c).filter(q => (q.m === 0) === (p.m === 0)).sort((a, b) => b.ca - a.ca).indexOf(p); return p.m === 0 ? (s === 0 ? 1 : 3) : s < 5 ? 0 : s < 12 ? 1 : s < 19 ? 2 : 3; };
export function ask(S, p) { const c = S.C[p.c]; let k = p.lst ? .85 : [1.75, 1.35, 1.05, .8][imp(S, p)]; if (age(p, S.day) < 22 && p.pa - p.ca > 25) k *= 1.25; if (p.un || p.wt) k *= .85; return nice(Math.max(val(S, p) * k, 5000) * (.85 + c.rep / 500)); }
// 이 선수가 우리에게 올 마음(0~100)
export function interest(S, p, c, status = 1) {
  const cur = p.c >= 0 ? S.C[p.c] : null, need = (p.ca + 28) / 2.02; let v = 62 + (c.rep - (cur ? cur.rep : need - 14)) * 2.6 + (c.rep - need) * 1.2 - status * 6; if (p.lst || p.un || p.wt) v += 18; if (!cur) v += 24; if (p.nat === c.nat) v += 7; if (age(p, S.day) > 31) v += 10; const L = c.lg && S.L.find(l => l.id === c.lg); if (L) v += (L.rep - 70) * .35; return clamp(Math.round(v), 0, 100);
}
export const intWord = v => v >= 78 ? '매우 관심 있음' : v >= 55 ? '관심 있음' : v >= 38 ? '조건에 따라' : v >= 20 ? '관심 적음' : '관심 없음';
export function demand(S, p, c, st) {
  const v = interest(S, p, c, st), base = Math.max(wageFor(p, (c.rep + (p.c >= 0 ? S.C[p.c].rep : c.rep)) / 2, S.day), p.c >= 0 ? p.w * (v > 65 ? 1.02 : 1.12) : 0), k = 1.28 - v * .0035 + [.1, 0, -.05, -.1, -.1][st], w = nice(base * k), y = age(p, S.day);
  return { w, y: y > 32 ? 1 : y > 29 ? 2 : y > 26 ? 3 : 4, sb: nice(w * (p.c < 0 ? 14 : 7)), ag: nice(w * 4), st: p.ca > level(S, c.id) + 4 ? 0 : p.ca > level(S, c.id) - 8 ? 1 : 2, v };
}
// 협상 한 번. o={w,y,sb,rc,st} d=요구 → {ok, mood, t, d}
export function nego(S, r, p, c, o, N) {
  const d = N.d, sc = (o.w / d.w - 1) * 2.4 + (o.sb / Math.max(1, d.sb) - 1) * .16 + (o.st - d.st) * -.14 + (o.y >= d.y ? .02 : -.07 * (d.y - o.y)) + (o.rc ? .07 : 0); N.n = (N.n || 0) + 1;
  if (sc >= -.03) return { ok: 1, t: '이 조건이면 좋습니다. 계약서에 서명하겠습니다.' };
  N.mood = clamp(N.mood - (sc < -.7 ? 45 : sc < -.35 ? 28 : 16), 0, 100); if (N.mood <= 0) { p.nx = S.day + 60; return { ok: -1, t: '더 이야기할 것이 없겠습니다. 협상은 여기까지입니다.' }; }
  if (N.n > 1 && sc > -.25) { d.w = nice(d.w * .97); d.sb = nice(d.sb * .92); }
  return { ok: 0, t: o.w < d.w * .8 ? '주급이 생각과 너무 다릅니다.' : o.st > d.st ? '팀에서 맡을 역할이 마음에 걸립니다.' : o.w < d.w ? '주급을 조금만 더 올려 주시면 좋겠습니다.' : o.sb < d.sb * .6 ? '계약금이 부족합니다.' : '조건을 조금 더 다듬어 봅시다.', d };
}
export function move(S, r, p, to, fee, o = {}) {                     // 실제로 옮긴다
  const fr = p.c, me = S.me.club; if (fr >= 0) { const c = S.C[fr]; c.pl = c.pl.filter(i => i !== p.id); const so = p.so && p.so.c !== fr ? Math.round(fee * p.so.k / 100) : 0; if (fr === me) { money(S, 'sell', fee - so); c.tb += Math.round((fee - so) * .7); S.me.stat.sell += fee; } else { c.bal += fee - so; c.tb += Math.round(fee * .7); } if (so) { const q = S.C[p.so.c]; if (q.id === me) money(S, 'sell', so); else q.bal += so; } }
  S.free = S.free.filter(i => i !== p.id); const c = S.C[to]; for (const k of ['no', 'lst', 'un', 'wt', 'rs', 'tf', 'rt', 'mn', 'tk', 'rec', 'wk', 'pm', 'pre', 'up', 'gr', 'so', 'bid', 'xl']) delete p[k];
  p.tr.push([S.day, fr, to, fee, o.ln ? 1 : 0]); p.mor = 4; p.st = o.st == null ? 2 : o.st; join(S, r, p, c, o.y || 3, o.w); p.rcl = o.rc || 0; if (o.so) p.so = { c: fr, k: o.so }; if (to === me) { money(S, 'buy', fee); money(S, 'bonus', o.sb || 0); c.tb -= fee; S.me.stat.buy += fee; p.up = []; p.gr = [p.ca]; } else { c.bal -= fee; c.tb -= fee; }
  numbers(S, c); S.hist.tm.unshift([S.day, p.id, full(p), fr, to, fee, o.ln ? 1 : 0]); if (S.hist.tm.length > 260) S.hist.tm.length = 260; if (fee > 2e7 || (S.L.find(l => l.id === c.lg) && my(S) && c.lg === my(S).lg && fee > 5e5)) news(S, full(p) + ', ' + c.n + ' 이적 (' + (fee ? eur(fee) : '자유 이적') + ')', { p: p.id });
}
export function loan(S, r, p, to, sh, ut) { const fr = p.c, c = S.C[fr]; c.pl = c.pl.filter(i => i !== p.id); const no = p.no; delete p.no; p.ln = { fr, to, sh, ut, no }; p.c = to; S.C[to].pl.push(p.id); delete p.rs; numbers(S, S.C[to]); p.tr.push([S.day, fr, to, 0, 1]); S.hist.tm.unshift([S.day, p.id, full(p), fr, to, 0, 1]); p.rec = []; }
export function unloan(S, p) { if (!p.ln) return; const { fr, to } = p.ln; S.C[to].pl = S.C[to].pl.filter(i => i !== p.id); p.c = fr; if (!S.C[fr].pl.includes(p.id)) S.C[fr].pl.push(p.id); delete p.no; p.ln = null; numbers(S, S.C[fr]); if (fr === S.me.club || to === S.me.club) mail(S, 'transfer', full(p) + ' 임대 복귀', jo(full(p), '이', '가') + ' 임대를 마치고 ' + jo(S.C[fr].n, '으로', '로') + ' 돌아갔다.', { ref: { p: p.id } }); }
export const freeze = (S, p, why) => { if (p.c >= 0) { const c = S.C[p.c]; c.pl = c.pl.filter(i => i !== p.id); } p.c = -1; p.ln = null; delete p.no; delete p.rs; delete p.lst; p.w = 0; if (!S.free.includes(p.id)) S.free.push(p.id); };
// ── 내 제안 ────────────────────────────────────
export function offer(S, r, p, o) {                                  // o={fee, so, ln, sh, bos}
  const c = my(S), b = { id: S.mid++, p: p.id, fr: c.id, to: p.c, fee: o.fee || 0, so: o.so || 0, ln: o.ln || 0, sh: o.sh == null ? 1 : o.sh, ut: o.ut || seasonEnd(S.day), bos: o.bos || 0, d: S.day, re: S.day + (p.c < 0 || o.bos ? 0 : r.int(1, 2)), st: 'wait' };
  S.bids.push(b); if (p.c < 0 || o.bos) { b.st = 'talk'; } return b;
}
export function bidDay(S, r) {
  for (const b of S.bids) {
    const p = S.P[b.p]; if (!p) { b.st = 'dead'; continue; } if (b.st === 'talk' && S.day - b.d > 14) { b.st = 'dead'; continue; }
    if (b.fr === S.me.club && b.st === 'wait' && b.re <= S.day) {
      if (p.c !== b.to || p.ln) { b.st = 'dead'; mail(S, 'transfer', full(p) + ' 영입 무산', '협상 도중 선수의 소속이 바뀌어 더는 진행할 수 없다.'); continue; } const c = S.C[b.to];
      if (b.ln) { const k = imp(S, p), y = age(p, S.day), ok = !p.nl && (k === 3 || (k === 2 && y < 24) || p.ll) && (b.sh >= .4 || p.ll); if (ok) { b.st = 'talk'; mail(S, 'transfer', c.n + ', ' + full(p) + ' 임대 허락', c.n + '에서 임대 제안을 받아들였다. 선수가 동의하면 바로 합류할 수 있다.', { req: 1, act: [['sign:' + b.id, '임대 마무리'], ['drop:' + b.id, '제안 철회']], ref: { p: p.id }, bid: b.id }); } else { b.st = 'no'; mail(S, 'transfer', c.n + ', ' + full(p) + ' 임대 거절', k < 2 ? '이번 시즌 꼭 필요한 선수라 보낼 생각이 없다는 답이 왔다.' : '급여를 더 부담하지 않으면 보낼 수 없다는 답이 왔다.', { ref: { p: p.id } }); } continue; }
      let a = ask(S, p) * (1 - b.so * .006); if (p.rcl && b.fee >= p.rcl) a = 0; if (p.nfs) a *= 1.4;
      if (b.fee >= a * .97) { b.st = 'talk'; mail(S, 'transfer', c.n + ', 이적료 합의', full(p) + '에 대한 ' + eur(b.fee) + ' 제안을 ' + c.n + '에서 받아들였다. 이제 선수와 개인 조건을 정할 차례다.', { req: 1, act: [['sign:' + b.id, '계약 협상'], ['drop:' + b.id, '제안 철회']], ref: { p: p.id }, bid: b.id }); }
      else if (b.fee >= a * .55 && (b.nn || 0) < 3) { b.st = 'counter'; b.cf = nice(Math.max(a * (.98 + r() * .1), b.fee * 1.05)); mail(S, 'transfer', c.n + '의 수정 제안', full(p) + '의 이적료로 ' + jo(eur(b.cf), '을', '를') + ' 원한다는 답이 왔다.', { req: 1, act: [['take:' + b.id, eur(b.cf) + ' 수락'], ['again:' + b.id, '다시 제안'], ['drop:' + b.id, '철회']], ref: { p: p.id }, bid: b.id }); }
      else { b.st = 'no'; mail(S, 'transfer', c.n + ', 제안 거절', p.lst ? '제안 금액이 기대에 한참 못 미친다고 했다.' : jo(full(p), '은', '는') + ' 팀에 중요한 선수여서 그 금액에는 보낼 수 없다고 했다.', { ref: { p: p.id } }); }
    }
    if (b.to === S.me.club && b.st === 'ask' && S.day - b.d > 7) { b.st = 'dead'; const m = S.mail.find(m => m.bid === b.id && m.req && !m.dn); if (m) { m.dn = 1; m.rp = '답하지 않아 제안이 사라졌다.'; } }
  }
  S.bids = S.bids.filter(b => S.day - b.d < 60);
}
export function finish(S, r, b, o) {                                 // 개인 합의가 끝났다
  const p = S.P[b.p]; b.st = 'done'; if (b.ln) { loan(S, r, p, S.me.club, b.sh, b.ut); mail(S, 'transfer', full(p) + ' 임대 영입', jo(full(p), '이', '가') + ' ' + dstr(b.ut) + '까지 임대로 합류했다.', { ref: { p: p.id } }); return; }
  const now = b.bos ? null : p.c < 0 || windowOpen(S.day) ? S.day : nextWindow(S.day); const when = b.bos ? Math.max(p.ex + 1, S.day + 1) : now; if (when === S.day) { move(S, r, p, S.me.club, b.fee, { ...o, so: b.so }); mail(S, 'transfer', full(p) + ' 영입 완료', jo(full(p), '이', '가') + ' ' + (b.fee ? eur(b.fee) + '에 ' : '자유 이적으로 ') + '합류했다. 계약 기간은 ' + o.y + '년, 주급은 ' + jo(eur(o.w), '이다', '다') + '.', { ref: { p: p.id } }); }
  else { p.pre = { to: S.me.club, d: when, fee: b.fee, o: { ...o, so: b.so } }; mail(S, 'transfer', full(p) + ' 영입 합의', jo(full(p), '은', '는') + ' ' + dstr(when) + '에 합류한다.', { ref: { p: p.id } }); }
}
// ── AI 거래 ────────────────────────────────────
const needOf = (S, c) => { const sl = [0, 1, 2, 3, 5, 8, 11, 10, 12, 13], s = squad(S, c.id), L = level(S, c.id); return sl.map(k => { const v = s.map(p => rateAt(p, k)).sort((a, b) => b - a), n = k === 2 || k === 8 ? 3 : 1; return [k, L + 4 - (v.slice(0, n + 1).reduce((a, b) => a + b, 0) / (n + 1) || 0)]; }).sort((a, b) => b[1] - a[1]); };
export function aiMarket(S, r) {
  const me = S.me.club, mine = me >= 0 ? S.C[me] : null;
  for (const p of S.P) if (p && p.pre && p.pre.d <= S.day) { const { to, fee, o } = p.pre; p.pre = null; move(S, r, p, to, fee, o); if (to === me) mail(S, 'transfer', full(p) + ' 합류', jo(full(p), '이', '가') + ' 팀에 합류했다.', { ref: { p: p.id } }); }
  if (windowOpen(S.day)) for (let n = 0; n < 12; n++) {
    const c = S.C[r.int(0, S.C.length - 1)]; if (c.id === me || !c.pl.length) continue; const [k, gap] = needOf(S, c)[r.int(0, 2)], L = level(S, c.id); if (gap < -6 && c.pl.length > 23) continue; let best = null, bs = -1;
    for (let i = 0; i < 90; i++) { const p = r() < .12 && S.free.length ? S.P[r.pick(S.free)] : S.P[r.int(0, S.P.length - 1)]; if (!p || p.c === c.id || p.c === me || p.ln || p.pre || (S.day - (p.jn || -999) < 150) || prof(p, k) < 14 || p.ca < L - 7 || p.ca > L + 24) continue; const f = p.c < 0 ? 0 : ask(S, p); if (f > c.tb || (p.c >= 0 && S.C[p.c].pl.length < 20) || interest(S, p, c) < 45) continue; const y = age(p, S.day), s = p.ca + Math.max(0, p.pa - p.ca) * .3 - Math.max(0, y - 28) * 3 - f / Math.max(1, c.tb) * 14; if (s > bs) { bs = s; best = p; } }
    if (best) { move(S, r, best, c.id, best.c < 0 ? 0 : ask(S, best), { y: r.int(2, 4) }); if (c.pl.length > 29) { const w = squad(S, c.id).filter(p => !p.ln && p.ca < L - 12).sort((a, b) => a.pa - b.pa)[0]; if (w) freeze(S, w); } }
  }
  if (!mine || !(windowOpen(S.day) || windowOpen(S.day + 14))) return;
  for (const p of squad(S, me)) {                                    // 우리 선수에게 오는 제안
    if (p.ln || p.pre || p.inj && !p.lst || S.day - (p.jn || -99) < 90 && !p.lst || S.bids.some(b => b.p === p.id && b.st === 'ask')) continue; const ch = p.lst ? .10 : p.wt ? .05 : .0032 * (p.ca > level(S, me) + 8 ? 1.7 : 1); if (r() > ch) continue;
    const V = val(S, p), cs = S.C.filter(c => c.id !== me && c.tb > V * .5 && level(S, c.id) < p.ca + 9 && level(S, c.id) > p.ca - 30 && interest(S, p, c) > (p.lst ? 30 : 48)); if (!cs.length) continue; const c = r.pick(cs); if (p.ll && r() < .6) { makeLoanBid(S, r, p, c); continue; }
    const f = nice(Math.min(c.tb, V * (p.lst ? .75 + r() * .3 : .95 + r() * .5))), b = { id: S.mid++, p: p.id, fr: c.id, to: me, fee: f, mx: f * (1.05 + r() * .3), so: 0, ln: 0, d: S.day, st: 'ask' }; S.bids.push(b);
    mail(S, 'transfer', c.n + ', ' + full(p) + ' 영입 제안', c.n + '에서 ' + full(p) + '의 이적료로 ' + jo(eur(f), '을', '를') + ' 제안했다. 선수의 평가액은 ' + eur(V) + ' 정도다.', { req: 1, act: [['acc:' + b.id, '수락'], ['neg:' + b.id, '협상'], ['rej:' + b.id, '거절']], ref: { p: p.id }, bid: b.id });
  }
}
function makeLoanBid(S, r, p, c) { const b = { id: S.mid++, p: p.id, fr: c.id, to: S.me.club, fee: 0, ln: 1, sh: r.pick([.5, .7, 1]), ut: seasonEnd(S.day), d: S.day, st: 'ask' }; S.bids.push(b); mail(S, 'transfer', c.n + ', ' + full(p) + ' 임대 제안', '시즌이 끝날 때까지 데려가고 싶다고 한다. 급여의 ' + Math.round(b.sh * 100) + '%를 부담하겠다는 조건이다.', { req: 1, act: [['acc:' + b.id, '수락'], ['rej:' + b.id, '거절']], ref: { p: p.id }, bid: b.id }); }
export function reply(S, r, b, k, fee) {                             // 우리 선수에 대한 제안에 답한다 → 결과 글
  const p = S.P[b.p], c = S.C[b.fr]; if (!p || p.c !== S.me.club) { b.st = 'dead'; return '선수가 이미 팀을 떠났다.'; }
  if (k === 'rej') { b.st = 'no'; if (r() < .3 && interest(S, p, c) > 70 && !p.lst) { p.mor = Math.max(0, p.mor - 1); if (r() < .3) p.un = '이적 무산'; } return c.n + '의 제안을 거절했다.'; }
  if (k === 'neg') { if (fee <= b.mx) { b.fee = fee; return reply(S, r, b, 'acc'); } if ((b.nn = (b.nn || 0) + 1) > 2 || fee > b.mx * 1.6) { b.st = 'no'; return c.n + '에서 금액이 너무 높다며 협상을 접었다.'; } b.fee = nice(Math.min(b.mx, b.fee + (b.mx - b.fee) * .7)); return c.n + '에서 ' + eur(b.fee) + '까지 올릴 수 있다고 했다.'; }
  b.st = 'done'; if (b.ln) { loan(S, r, p, c.id, 1 - b.sh, b.ut); p.ln.sh = b.sh; return jo(full(p), '이', '가') + ' ' + c.n + '에 임대로 합류했다.'; }
  if (interest(S, p, c) < 22) return jo(full(p), '은', '는') + ' 이적을 거부하고 남기로 했다.'; if (windowOpen(S.day)) { move(S, r, p, c.id, b.fee, { y: 3 }); return jo(full(p), '이', '가') + ' ' + eur(b.fee) + '에 팀을 떠났다.'; } p.pre = { to: c.id, d: nextWindow(S.day), fee: b.fee, o: { y: 3 } }; return jo(full(p), '은', '는') + ' ' + dstr(p.pre.d) + '에 팀을 떠난다.';
}
// ── 스카우트 ───────────────────────────────────
export const know = (S, p) => !S.opt.mask || p.c === S.me.club || (p.ln && p.ln.fr === S.me.club) ? 100 : Math.min(100, (S.scout.know[p.id] || 0) + (my(S) && p.c >= 0 && S.C[p.c].lg === my(S).lg ? 30 : 0) + (p.ca > 150 ? 30 : p.ca > 135 ? 15 : 0));
export const SCOUTAT = [['', '전 세계'], ['EN', '잉글랜드'], ['ES', '스페인'], ['IT', '이탈리아'], ['DE', '독일'], ['FR', '프랑스'], ['NL', '네덜란드'], ['PT', '포르투갈'], ['KR', '대한민국'], ['JP', '일본']];
export function scoutWeek(S, r) {
  if (S.me.club < 0) return; const c = my(S), L = level(S, c.id);
  for (const a of S.scout.as) { const s = S.ST[a.s]; if (!s || s.c !== c.id) { a.dead = 1; continue; } money(S, 'scout', 400 + c.rep * 30);
    if (a.p != null) { const k = S.scout.know; k[a.p] = Math.min(100, (k[a.p] || 0) + 22 + s.a[0] * 2); if (k[a.p] >= 100) { a.dead = 1; const p = S.P[a.p]; if (p) mail(S, 'staff', full(p) + ' 스카우트 보고', s.n.join(' ') + ' 스카우트가 관찰을 마쳤다. ' + (p.ca > L + 6 ? '우리 팀 주전보다 낫다는 평가다.' : p.ca > L - 8 ? '주전 경쟁을 할 만하다고 한다.' : '지금 팀에 큰 도움이 되기는 어렵다고 한다.'), { ref: { p: p.id } }); } continue; }
    const found = []; for (let i = 0; i < 160 + s.a[2] * 14; i++) { const p = S.P[r.int(0, S.P.length - 1)]; if (!p || p.c === c.id || S.short.includes(p.id) || (a.nat && (p.c >= 0 ? S.C[p.c].nat : p.nat) !== a.nat) || (a.pos != null && a.pos >= 0 && prof(p, a.pos) < 14)) continue; const y = age(p, S.day); if (a.yg && y > 21) continue; if (a.yg ? p.pa < L + 4 : p.ca < L - 4) continue; if (interest(S, p, c) < 40) continue; found.push([p, (a.yg ? p.pa : p.ca) + r.g(0, 24 - s.a[a.yg ? 1 : 0])]); }
    found.sort((x, y) => y[1] - x[1]); a.n = (a.n || 0) + 1; for (const [p] of found.slice(0, 3)) { const k = S.scout.know; k[p.id] = Math.min(100, (k[p.id] || 0) + 40 + s.a[0] * 2); a.f = [p.id].concat((a.f || []).filter(x => x !== p.id)).slice(0, 24); }
    if (found.length && a.n % 2 === 1) { const p = found[0][0]; mail(S, 'staff', '스카우트 추천: ' + full(p), s.n.join(' ') + ' 스카우트가 ' + (p.c >= 0 ? S.C[p.c].n + '의 ' : '무소속 ') + full(p) + ' 등 ' + Math.min(3, found.length) + '명을 추천했다.', { ref: { p: p.id }, act: [['ps:' + p.id, '선수 보기'], ['sl:' + p.id, '관심 목록에 넣기']] }); } }
  S.scout.as = S.scout.as.filter(a => !a.dead);
}
// ── 계약 만료·은퇴·새 얼굴 (시즌 끝) ─────────────
export function rollover(S, r) {
  const me = S.me.club, gone = [];
  for (const p of S.P) if (p && p.ln && p.ln.ut <= S.day + 1) unloan(S, p);
  for (const p of S.P) { if (!p) continue; const y = age(p, S.day);
    if (y >= 33 && !p.pre && r() < (y - 32) * .13 + (p.c < 0 ? .3 : 0) + (p.m === 0 ? -.2 : 0) || (p.c < 0 && r() < (y > 27 ? .45 : y > 22 ? .3 : .15))) { if (p.c === me && me >= 0) gone.push(full(p)); if (p.c >= 0) S.C[p.c].pl = S.C[p.c].pl.filter(i => i !== p.id); S.free = S.free.filter(i => i !== p.id); S.short = S.short.filter(i => i !== p.id); S.P[p.id] = null; continue; }
    if (p.c >= 0 && p.ex <= S.day) { if (p.pre) { const { to, fee, o } = p.pre; p.pre = null; move(S, r, p, to, fee, o); } else if (p.c === me && me >= 0) { mail(S, 'player', full(p) + ' 계약 만료', jo(full(p), '이', '가') + ' 계약 기간을 마치고 팀을 떠났다.'); freeze(S, p); } else { const L = level(S, p.c); if (p.ca + Math.max(0, p.pa - p.ca) * .4 > L - 17 && r() < .9) { p.ex = plus(seasonEnd(S.day + 5), r.int(0, 3)); p.w = nice(wageFor(p, S.C[p.c].rep, S.day)); } else freeze(S, p); } } }
  if (gone.length) mail(S, 'player', '은퇴 소식', gone.join(', ') + ' 선수가 현역 생활을 마치기로 했다.');
  for (const c of S.C) { const L = S.L.find(l => l.id === c.lg); c.rep = Math.round((c.rep + ((L ? Math.min(L.rep + 2, Math.max(L.rep - 26, c.rep)) : c.rep) - c.rep) * .2 + (c.r0 - c.rep) * .06) * 10) / 10; if (c.id === me) continue; c.tb = Math.round(budgetFor(c.rep) * (.55 + r() * .8)); while (c.pl.length < 24) { const has = {}; for (const p of squad(S, c.id)) has[p.m] = (has[p.m] || 0) + 1; const want = [[0, 3], [2, 4], [1, 2], [3, 2], [5, 2], [8, 4], [11, 2], [10, 2], [12, 2], [13, 3]].sort((a, b) => ((has[a[0]] || 0) / a[1]) - ((has[b[0]] || 0) / b[1])), pos = want[0][0], old = r() < .45, b = caBase(c.rep); const p = newPlayer(r, S.P.length, { nat: r() < .8 ? c.nat : r.pick(['BR', 'FR', 'AR', 'ES', 'NG', 'DE', 'KR']), pos, ca: clamp(b - (old ? 12 : 34) + r.g(0, 8), 26, 170), age: old ? r.int(21, 28) : r.int(16, 19), day: S.day, pa: Math.round(clamp(b + 2 + r.g(0, 16), 45, 198)) }); p.st = old ? 2 : 3; join(S, r, p, c, r.int(2, 4)); } numbers(S, c); }
}
export { stars, STATUS, staffLv, staffOf, last, full };
