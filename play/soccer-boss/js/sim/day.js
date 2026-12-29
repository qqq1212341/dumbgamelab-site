// 하루가 지나가는 순서와, 경기 결과가 세계에 남기는 것. 화면은 advance() 하나만 부른다.
import { judgeChallenge } from './challenge.js';
import { maker, clamp } from './rng.js';
import { stat0, apps, avgR, full, last, age, dateOf, dayOf, nice } from './player.js';
import { squad, my, wages, level, sideOf, newTac, autoPick, lineup, numbers, person, seasonEnd } from './world.js';
import { newSeason, byDay, comp, record, closeSeason, table, rankOf, agg, winner, addFx, prizeOf, promo } from './comps.js';
import { quick } from './quick.js';
import { mail, money, news, eur, jo, dstr, dfull, inSum, exSum } from './money.js';
import { recover, growth, moodWeek, newBoard, boardMonth, conf, youth, staffOf, staffLv, CUPTG } from './people.js';
import { bidDay, aiMarket, scoutWeek, rollover, windowOpen, reply, freeze } from './market.js';
export const rngOf = S => { const r = maker(1); r.set(S.rng); return r; };
const wrap = (S, fn) => { const r = rngOf(S), o = fn(r); S.rng = r.state(); return o; };
export const compName = (S, id) => id === 'FR' ? '친선 경기' : (comp(S, id) || { n: '' }).n;
export const myFx = S => S.FX.filter(f => f.h === S.me.club || f.a === S.me.club).sort((a, b) => a.d - b.d || a.i - b.i);
export const nextFx = S => myFx(S).find(f => !f.g) || null;
export const todayFx = S => S.me.club < 0 ? null : byDay(S, S.day).find(f => !f.g && (f.h === S.me.club || f.a === S.me.club)) || null;
// ── 취임 ──────────────────────────────────────
export function takeJob(S, cid) {
  return wrap(S, r => {
    S.me.club = cid; S.me.since = S.day; S.me.rep = Math.max(S.me.rep, 0); const c = my(S); c.mg.me = 1; S.T = newTac(c.mg.fm); S.TS = [S.T]; S.fin = { yr: {}, mo: {}, last: {}, bal: [[S.day, c.bal]] }; S.tr = { int: 1, pre: 0, un: {} }; S.short = S.short || []; S.bids = S.bids.filter(b => b.st === 'done');
    for (const k of [1, 1, 1, 2, 2, 3]) if (staffOf(S, cid, k).length < (k === 1 ? 3 : k === 2 ? 2 : 1)) { const f = S.ST.filter(s => s && s.c < 0 && s.k === k).sort((a, b) => Math.abs(a.lv - c.rep / 6.4) - Math.abs(b.lv - c.rep / 6.4))[0]; if (f) { f.c = cid; f.ex = S.day + 700; } }
    if (!S.opt.first && S.day < 70) c.tb = 0; status(S); for (const p of squad(S, cid)) { p.gr = [p.ca]; p.rec = []; } S.me.w = nice(400 * Math.exp(c.rep * .045)); S.me.ex = seasonEnd(S.day) + 730; newBoard(S); autoPick(S, S.T); S.me.hist.push({ c: cid, n: c.n, f: S.day, t: null, m: 0, w: 0, d: 0, l: 0 });
    mail(S, 'board', c.n + ' 감독 취임', S.me.n + ' 감독님, ' + c.n + '에 오신 것을 환영합니다. 이번 시즌 이사회가 바라는 것은 ' + S.board.txt + ', 국내 컵 목표는 ' + CUPTG[S.board.cup] + '입니다. 이적 예산은 ' + eur(c.tb) + ', 급여 예산은 주당 ' + eur(c.wb) + '입니다.', { from: '회장' });
    const s = squad(S, cid).sort((a, b) => b.ca - a.ca), y = s.filter(p => age(p, S.day) < 21).sort((a, b) => b.pa - a.pa)[0]; const co = staffOf(S, cid, 0)[0] || { n: ['수석', '코치'] };
    mail(S, 'staff', '수석 코치의 선수단 보고', '가장 믿을 만한 선수는 ' + full(s[0]) + ', ' + full(s[1]) + ', ' + full(s[2]) + '입니다.' + (y ? ' 유망주 중에서는 ' + full(y) + '에게 기대가 큽니다.' : '') + ' 우리 선수단에는 ' + S.T.n + ' 포메이션이 잘 맞습니다.', { from: co.n.join(' '), act: [['go:squad', '선수단 보기'], ['go:tactics', '전술 짜기']] });
    news(S, S.me.n + ', ' + c.n + ' 감독 부임', { c: cid });
  });
}
export function status(S) { const s = squad(S, S.me.club).sort((a, b) => b.ca - a.ca); s.forEach((p, i) => { p.st = age(p, S.day) < 21 && i > 13 ? 3 : i < 4 ? 0 : i < 12 ? 1 : i < 23 ? 2 : 4; }); }
export function begin(S) { wrap(S, r => { newSeason(S, r); friendlies(S, r); }); }
function friendlies(S, r) { const me = S.me.club; if (me < 0) return; const c = my(S), d0 = dayOf(S.sn, 7, 1); const op = S.C.filter(x => x.id !== me && Math.abs(x.rep - c.rep) < 14 && x.lg !== c.lg); for (const k of [10, 17, 24, 31]) { if (d0 + k <= S.day) continue; const o = r.pick(op); addFx(S, { c: 'FR', rd: 0, d: d0 + k, h: k % 2 ? me : o.id, a: k % 2 ? o.id : me, lb: '친선 경기' }); } }
// ── 경기 뒤 정산 ───────────────────────────────
export function side(S, r, cid, f) { if (cid === S.me.club) { const { xi, be } = lineup(S, S.T); return { id: cid, name: S.C[cid].n, xi: xi.map((p, i) => p && ({ p, slot: S.T.sl[i] })).filter(Boolean), subs: be, tac: S.T.t, sp: S.T.sp, cap: S.T.cap, ai: true }; } const big = f && f.c !== 'FR' && (f.c === 'EU' || (comp(S, f.c) || {}).t === 'lg'); return sideOf(S, cid, { rot: !big }); }
export function simFx(S, r, f) { const H = side(S, r, f.h, f), W = side(S, r, f.a, f); return quick(r, H, W, { ko: !!f.k, agg: agg(S, f), neutral: f.n }); }
export function settle(S, r, f, res) {
  f.g = res.g; if (res.pens) f.p = res.pens; if (res.et) f.et = 1; const me = S.me.club, mine = f.h === me || f.a === me, fr = f.c === 'FR', K = comp(S, f.c), keep = mine || (my(S) && f.c === my(S).lg) || f.rd >= 90 || f.c === 'EU'; if (keep) f.sc = res.goals; if (mine) { f.rt = res.rows.map(a => a.map(q => [q.p.id, Math.round(q.from), Math.round(q.to), Math.round(q.rt * 10), q.g || 0, q.as || 0])); if (res.st) f.sx = res.st; } let mom = null;
  for (const s of [0, 1]) {
    const cid = s ? f.a : f.h, c = S.C[cid], o = res.g[1 - s], g = res.g[s]; c.fo = c.fo.slice(-9).concat(fr ? [] : [g > o ? 'W' : g === o ? 'D' : 'L']);
    if (!fr) for (const id of c.pl) { const p = S.P[id]; if (p && p.sus > 0) p.sus--; }
    const played = new Set();
    for (const q of res.rows[s]) { const p = q.p, m = q.to - q.from; played.add(p.id); if (m <= 0 && q.from) continue; if (!mom || q.rt > mom.rt) mom = q; p.cond = Math.max(30, Math.round((q.cond != null ? q.cond : p.cond - m / 90 * (32 - p.a[15] * .7)) * 10) / 10); if (cid === me) (p.rec = p.rec || []).push(m); if (fr) continue;
      const t = p.s; if (q.from) t.sb++; else t.ap++; t.g += q.g; t.as += q.as; t.y += q.y; t.r += q.r; t.rt = Math.round((t.rt + q.rt) * 10) / 10; t.min += m; if (!o && q.pos < 5) t.cs++; p.fo = p.fo.slice(-9).concat([q.rt]); if (q.st) { t.sh += q.st.sh; t.ta += q.st.ta + q.st.in; t.kp += q.st.kp; t.pa += q.st.pc; t.pt += q.st.pa; }
      if (q.r) { p.sus = r.int(1, 3); if (cid === me) mail(S, 'player', full(p) + ' 출전 정지', '퇴장으로 ' + p.sus + '경기에 나설 수 없다.', { ref: { p: p.id } }); } else if (q.y && t.y % 5 === 0) { p.sus = 1; if (cid === me) mail(S, 'player', full(p) + ' 경고 누적', '경고 ' + t.y + '장이 쌓여 다음 경기에 나설 수 없다.', { ref: { p: p.id } }); } }
    if (cid === me) { for (const p of squad(S, me)) { p.rec = (p.rec || []); if (!played.has(p.id)) p.rec.push(0); p.rec = p.rec.slice(-6); } }
  }
  if (mom) { f.mo = mom.p.id; if (!fr) mom.p.s.mo++; }
  for (const [id, z] of res.inj) { const p = S.P[id]; if (!p) continue; p.inj = { n: z.n, d: S.day + z.len, f: S.day }; p.ij = (p.ij || []).slice(-5).concat([[S.day, z.n, z.len]]); if (p.c === me) mail(S, 'player', full(p) + ' 부상', z.n + ' 진단을 받았다. 복귀까지 ' + (z.len < 11 ? '약 ' + z.len + '일' : '약 ' + Math.round(z.len / 7) + '주') + ' 걸릴 것으로 보인다.', { ref: { p: id }, act: [['go:medical', '의무실 보기']] }); }
  if (my(S) && f.h === me) { const c = my(S), O = S.C[f.a], att = Math.min(c.cap, Math.round(c.cap * clamp(.5 + (O.rep - c.rep) * .012 + (S.board ? S.board.v.fan : 60) * .004 + (fr ? -.35 : 0) + r() * .08, .15, 1))); f.att = att; money(S, 'gate', att * Math.max(9, 11 + (c.rep - 50) * .52)); money(S, 'shop', att * 2.2); } else f.att = f.att || Math.round(S.C[f.h].cap * (.6 + r() * .35));
  if (mine) { const s = f.h === me ? 0 : 1, a = res.g[s], b = res.g[1 - s], w = f.k && a === b ? winner(S, f) === me : a > b; const M = S.me.stat, H = S.me.hist[S.me.hist.length - 1]; if (!fr) { for (const o of [M, H]) { o.m++; if (w) o.w++; else if (a === b) o.d++; else o.l++; } M.gf += a; M.ga += b; S.me.rep = clamp(S.me.rep + (w ? .35 : a === b ? 0 : -.25) * (1 + (S.C[s ? f.h : f.a].rep - my(S).rep) * .02), 5, 99); if (S.board) { const v = S.board.v; v.fan = clamp(v.fan + (w ? 3 : a === b ? -1 : -4), 0, 100); } }
    for (const p of squad(S, me)) if (r() < .3) p.mor = clamp(p.mor + (w ? 1 : a < b - 1 ? -1 : 0), 0, 6); S.last = f.i; }
  for (const e of record(S, r, f)) event(S, r, e); if (mine && !fr) prize(S, f, K);
}
function prize(S, f, K) { if (!K || !(f.k || K.t === 'gr')) return; const me = S.me.club, c = my(S), w = f.k ? winner(S, f) === me : f.g[f.h === me ? 0 : 1] > f.g[f.h === me ? 1 : 0]; if (!w) return; if (K.id === 'EU') money(S, 'prize', f.k ? 9e6 : 2.1e6); else if (K.id === 'AS') money(S, 'prize', f.k ? 9e5 : 1.2e5); else if (f.k) money(S, 'prize', 1500 * c.rep * Math.pow(1.7, f.rd - 90)); }
function event(S, r, e) {
  const me = S.me.club, K = e.K, c = my(S);
  if (e.k === 'title') { const w = S.C[e.c], n = K.n; if (K.id[0] !== 'P') { S.hist.win.unshift([S.sn, n, e.c, e.u, K.id]); w.tro.push([S.sn, n]); } else if (c && c.nat === K.nat) news(S, jo(w.n, '이', '가') + ' 승격 플레이오프에서 이겨 1부로 올라간다', { c: e.c }); if (e.c === me) { if (K.id[0] !== 'P') { S.me.tro.push([S.sn, n, w.n]); S.me.rep = Math.min(99, S.me.rep + (K.id === 'EU' ? 12 : K.t === 'lg' ? 8 : 5)); } money(S, 'prize', K.id === 'EU' ? 2e7 : K.id === 'AS' ? 4e6 : K.t === 'lg' ? 9000 * Math.exp(w.rep * .075) : 3000 * Math.exp(w.rep * .06)); if (S.board) { S.board.v.fan = 100; S.board.v[K.t === 'lg' ? 'lg' : 'cup'] = 100; } mail(S, 'board', K.id[0] === 'P' ? '1부 승격!' : n + ' 우승!', K.id[0] === 'P' ? '승격 플레이오프를 이겨 다음 시즌 1부에서 뛴다. 도시 전체가 축제 분위기다.' : jo(w.n, '이', '가') + ' ' + n + ' 정상에 올랐다. 이사회와 팬 모두 감독에게 박수를 보내고 있다.', { win: 1, from: '회장' }); } else if (!c || K.nat === c.nat || K.id === 'EU' || K.id === 'AS') news(S, jo(w.n, '이', '가') + ' ' + n + (K.id[0] === 'P' ? ' 승리' : ' 우승'), { c: e.c }); }
  if (e.k === 'ko' && e.l === me && K.id[0] !== 'P') { if (S.board && K.id[0] === 'C') { const got = K.cur <= 1 ? 4 : K.cur === 2 ? 3 : K.cur <= 4 ? 2 : 1; S.board.v.cup = clamp(got >= S.board.cup + 1 ? 85 : got === S.board.cup ? 66 : 34, 0, 100); } mail(S, 'match', K.n + ' 탈락', S.C[e.w].n + '에 져 대회를 마쳤다.'); }
  if (e.k === 'draw' && c && e.cl.includes(me)) { const f = S.FX.slice().reverse().find(f => f.c === K.id && !f.g && (f.h === me || f.a === me)); if (f) mail(S, 'match', K.n + ' 대진 추첨', (f.lb || '').replace(' 2차전', '').replace(' 1차전', '') + ' 상대는 ' + jo(S.C[f.h === me ? f.a : f.h].n, '으로', '로') + ' 정해졌다.', { act: [['go:fixtures', '일정 보기']] }); }
}
// ── 하루 ──────────────────────────────────────
export function others(S) { if (S._pend && S._pd === S.day) return S._pend; const L = wrap(S, r => byDay(S, S.day).filter(f => !f.g && f.h !== S.me.club && f.a !== S.me.club).map(f => [f, simFx(S, r, f)])); Object.defineProperty(S, '_pend', { value: L, writable: true, configurable: true, enumerable: false }); Object.defineProperty(S, '_pd', { value: S.day, writable: true, configurable: true, enumerable: false }); return L; }
export function advance(S) {                                        // 하루를 넘긴다 → {k:'match'|'mail'|'day'}
  const f0 = todayFx(S); if (f0) return { k: 'match', f: f0 }; const must = S.mail.find(m => m.req && !m.dn); if (must) return { k: 'must', m: must };
  const p = others(S); wrap(S, r => { for (const [f, res] of p) if (!f.g) settle(S, r, f, res); }); S._pend = null; S._new = 0;
  S.day++; if (S.vac) { S.vac--; }
  wrap(S, r => { recover(S); const d = dateOf(S.day), wd = d.getUTCDay(), md = d.getUTCDate(), mo = d.getUTCMonth() + 1;
    bidDay(S, r); aiMarket(S, r); if (wd === 1) week(S, r); if (md === 1) month(S, r, mo); if (mo === 3 && md === 14) intake(S, r); if (S.day === S.end) finale(S, r); if (mo === 7 && md === 1) fresh(S, r);
    if (S.me.club >= 0) { if (mo === 9 && md === 1) mail(S, 'transfer', '여름 이적 시장 마감', '이적 시장이 닫혔다. 다음 이적 시장은 1월 1일에 열린다. 그때까지는 무소속 선수만 영입할 수 있다.'); if (mo === 1 && md === 1) mail(S, 'transfer', '겨울 이적 시장 시작', '이적 시장이 1월 31일까지 열린다. 이적 예산은 ' + jo(eur(my(S).tb), '이다', '다') + '.', { act: [['go:transfers', '선수 찾기']] }); }
  });
  const f = todayFx(S); if (f) return { k: 'match', f, day: 1 }; return { k: S._new ? 'mail' : 'day' };
}
function week(S, r) {
  if (S.me.club >= 0) { const c = my(S), w = wages(S, c.id); money(S, 'wage', w); money(S, 'staff', staffOf(S, c.id).reduce((a, s) => a + s.w, 0) + S.me.w); const L = S.L.find(l => l.id === c.lg); money(S, 'tv', nice(1500 * Math.exp((L.rep - 40) * .075) * (.7 + c.rep / 250) * (L.tier === 1 ? 1.5 : 1))); money(S, 'spon', nice(900 * Math.exp(c.rep * .07))); money(S, 'run', c.cap * 1.1 + 1500 * c.tf); money(S, 'youth', 700 * c.yf); if (S.me.stat.m % 1 === 0) { moodWeek(S, r); scoutWeek(S, r); }
    for (const p of squad(S, c.id)) { const l = p.ex - S.day; if (!p.ln && !p.pre && (l > 176 && l <= 183 || l > 85 && l <= 92)) mail(S, 'player', full(p) + ' 계약 만료 임박', '계약이 ' + dfull(p.ex) + '에 끝난다.' + (l < 184 ? ' 이제 다른 구단이 자유 계약으로 접촉할 수 있다.' : ''), { ref: { p: p.id }, act: [['renew:' + p.id, '재계약 협상'], ['ps:' + p.id, '선수 보기']] }); }
    for (const p of squad(S, c.id)) if (!p.ln && !p.pre && p.ex - S.day < 180 && r() < .015) { const cs = S.C.filter(x => x.id !== c.id && Math.abs(level(S, x.id) - p.ca) < 14); if (cs.length) { const t = r.pick(cs); p.pre = { to: t.id, d: p.ex + 1, fee: 0, o: { y: 3 } }; mail(S, 'transfer', full(p) + ', 자유 이적 합의', jo(full(p), '이', '가') + ' 계약이 끝나면 ' + t.n + '에 입단하기로 했다.', { ref: { p: p.id } }); } } }
  jobs(S, r);
}
function month(S, r, mo) {
  for (const p of S.P) if (p) growth(S, r, p); const c = my(S); if (!c) return; const K = S.nx ? null : comp(S, c.lg), rk = rankOf(S, c.id), pl = K ? K.tb[c.id][0] : 0; if (K && pl > 3) boardMonth(S, rk, pl, K.R); const F = S.fin; F.last = F.mo; F.mo = {}; F.bal.push([S.day, c.bal]); F.bal = F.bal.slice(-24);
  const up = squad(S, c.id).filter(p => p.gr && p.gr.length > 1 && p.gr[p.gr.length - 1] > p.gr[p.gr.length - 2] + 1).slice(0, 4).map(full); if (mo !== 7) mail(S, 'staff', '월간 훈련 보고', up.length ? '지난달 가장 눈에 띄게 성장한 선수는 ' + up.join(', ') + '입니다.' : '지난달에는 크게 달라진 선수가 없습니다.', { act: [['go:training', '훈련 보기']] });
  if (S.board && pl > 5) { const v = conf(S); if (v < 30) { S.board.warn++; if (S.board.warn >= 3 || v < 16) return sack(S, r); mail(S, 'board', '이사회의 경고', '이사회가 최근 성적에 불안해하고 있다. 지금 순위는 ' + rk + '위, 목표는 ' + jo(S.board.txt, '이다', '다') + '. 빨리 결과를 내지 못하면 자리가 위험하다.', { from: '회장' }); } else if (v > 45) S.board.warn = 0; }
  if (c.bal < 0 && mo % 3 === 0) mail(S, 'board', '재정 경고', '구단 잔고가 ' + eur(c.bal) + '까지 떨어졌다. 선수를 팔거나 급여를 줄여야 한다.', { from: '재무 이사', act: [['go:finance', '재정 보기']] }); if (c.bal < 0) { c.tb = Math.min(c.tb, 0); }
}
export function sack(S, r, quit) { const c = my(S), H = S.me.hist[S.me.hist.length - 1]; H.t = S.day; c.mg = { ...person(r, c.nat), age: r.int(40, 60), st: r.int(0, 6), fm: c.mg.fm }; for (const p of squad(S, c.id)) { delete p.rs; delete p.lst; } S.me.club = -1; S.board = null; if (!quit) S.me.rep = Math.max(5, S.me.rep - 7); mail(S, 'job', quit ? c.n + ' 감독 사임' : c.n + ' 감독 경질', quit ? '감독 자리에서 물러났다. 구직 센터에서 새 팀을 찾을 수 있다.' : '이사회가 성적 부진을 이유로 계약을 끝내기로 했다. 구직 센터에서 새 팀을 찾을 수 있다.', { act: [['go:jobs', '구직 센터']] }); for (const m of S.mail) if (m.req && !m.dn && !m.jb) m.dn = 1; news(S, S.me.n + ', ' + c.n + ' 감독에서 물러나', { c: c.id }); }
function jobs(S, r) {
  S.jobs = S.jobs || []; if (!S.nx) for (const L of S.L) { const K = comp(S, L.id); if (!K) continue; const t = table(S, L.id), ex = L.cl.slice().sort((a, b) => S.C[b].rep - S.C[a].rep); for (const id of L.cl) if (id !== S.me.club && !S.jobs.some(j => j.c === id) && K.tb[id][0] > 7 && r() < (t.indexOf(id) - ex.indexOf(id) > L.cl.length * .3 ? .05 : .0012)) { S.jobs.push({ c: id, d: S.day }); if (my(S) && L.id === my(S).lg) news(S, S.C[id].n + ', 감독 교체 결정', { c: id }); } }
  for (const j of S.jobs) { const c = S.C[j.c]; if (j.ap && !j.an && S.day - j.ap >= 3) { j.an = 1; const v = 50 + (S.me.rep - c.rep) * 2.3 + (r() - .5) * 26; if (v > 42) mail(S, 'job', c.n + '의 감독직 제안', '구단에서 ' + S.me.n + ' 감독을 새 사령탑으로 맞고 싶다고 한다.', { req: 1, jb: 1, act: [['job:' + j.c, '수락'], ['nojob:' + j.c, '거절']] }); else mail(S, 'job', c.n + ' 지원 결과', '더 경험 많은 감독을 찾고 있다는 답이 왔다.', { jb: 1 }); } }
  S.jobs = S.jobs.filter(j => { if (j.an && S.mail.some(m => m.req && !m.dn && m.act && m.act[0][0] === 'job:' + j.c)) return true; if (S.day - j.d > 24) { const c = S.C[j.c]; c.mg = { ...person(r, r() < .5 ? c.nat : r.pick(['ES', 'IT', 'DE', 'PT', 'AR'])), age: r.int(38, 62), st: r.int(0, 6), fm: r.int(0, 10) }; return false; } return true; });
  if (S.me.club < 0 && !S.jobs.some(j => S.C[j.c].rep < S.me.rep + 6)) { const cs = S.C.filter(c => c.lg && c.rep < S.me.rep + 5).sort((a, b) => b.rep - a.rep).slice(0, 14); const c = cs.length ? r.pick(cs) : S.C.filter(c => c.lg).sort((a, b) => a.rep - b.rep)[r.int(0, 5)]; if (!S.jobs.some(j => j.c === c.id)) S.jobs.push({ c: c.id, d: S.day }); }
}
function intake(S, r) { const c = my(S); if (!c) return; const g = youth(S, r, c, r.int(5, 8), 1), b = g.slice().sort((a, b) => b.pa - a.pa)[0]; mail(S, 'staff', '유소년 선수 ' + g.length + '명 승격', '올해 유소년 팀에서 ' + g.length + '명이 2군에 합류했다. 코치진은 ' + full(b) + '에게 가장 큰 기대를 걸고 있다.', { act: [['go:reserves', '2군 보기'], ['ps:' + b.id, full(b)]] }); }
function finale(S, r) {
  const me = S.me.club, c = my(S), K = c && comp(S, c.lg), rk = c && rankOf(S, me); const res = closeSeason(S); S.sum = res.fin; judgeChallenge(S, res); if (!c) return; const L0 = S.L.find(l => S.nx[l.id] && S.nx[l.id].includes(me)), up = res.up.includes(me), dn = res.down.includes(me), n = Object.keys(K.tb).length; money(S, 'prize', nice(700 * Math.exp(c.rep * .07) * (n - rk + 3)));
  S.me.hist[S.me.hist.length - 1].ls = [S.sn, K.n, rk]; (S.me.sea = S.me.sea || []).push([S.sn, c.n, K.n, rk, up ? 1 : dn ? -1 : 0]); const sc = squad(S, me).slice().sort((a, b) => b.s.g - a.s.g)[0], be = squad(S, me).filter(p => apps(p.s) > 12).sort((a, b) => avgR(b.s) - avgR(a.s))[0];
  mail(S, 'board', S.sn + '/' + String(S.sn + 1).slice(2) + ' 시즌 결산', K.n + ' ' + rk + '위로 시즌을 마쳤다.' + (up ? ' 다음 시즌에는 ' + L0.ko + '에서 뛴다.' : dn ? ' 아쉽게 강등돼 다음 시즌에는 ' + L0.ko + '에서 뛴다.' : '') + (sc && sc.s.g ? ' 팀 최다 득점자는 ' + sc.s.g + '골을 넣은 ' + full(sc) + '.' : '') + (be ? ' 올해의 선수는 평균 평점 ' + avgR(be.s).toFixed(2) + '의 ' + full(be) + '.' : ''), { from: '회장' });
  if (S.board) { const d = S.board.tg - rk; S.board.v.lg = clamp(S.board.v.lg + d * 4, 0, 100); if (dn) S.board.v.lg = Math.min(S.board.v.lg, 24); if (conf(S) < 24) sack(S, r); }
}
function fresh(S, r) {                                              // 7월 1일: 새 시즌
  rollover(S, r); for (const p of S.P) { if (!p) continue; if (apps(p.s)) p.h.push([S.sn, p.c >= 0 ? p.c : -1, apps(p.s), p.s.g, p.s.as, Math.round(avgR(p.s) * 100) / 100]); if (p.h.length > 16) p.h.shift(); p.s = stat0(); p.sus = 0; p.wk = null; if (p.c === S.me.club && p.caps != null && p.ca > 140 && r() < .5) p.caps += r.int(2, 9); }
  S.sn++; newSeason(S, r); const c = my(S); if (c) { friendlies(S, r); const v = S.board ? conf(S) : 60, bal = c.bal; c.tb = Math.max(c.tb, 0) + nice(clamp(bal * .32, 0, 4e8) * (.7 + v / 200)); c.wb = nice(Math.max(c.wb * (1 + (v - 50) / 900), wages(S, c.id) * 1.06)); newBoard(S); if (S.board) for (const k in S.board.v) S.board.v[k] = Math.round((60 + v) / 2); S.fin.yr = {}; status2(S); mail(S, 'board', S.sn + '/' + String(S.sn + 1).slice(2) + ' 시즌 목표', '이번 시즌 리그 목표는 ' + S.board.txt + ', 컵 대회 목표는 ' + jo(CUPTG[S.board.cup], '이다', '다') + '. 이적 예산은 ' + jo(eur(c.tb), '이다', '다') + '.', { from: '회장', act: [['go:finance', '예산 보기']] }); }
}
function status2(S) { for (const p of squad(S, S.me.club)) { p.gr = p.gr || [p.ca]; p.rec = []; } }
// ── 편지 답하기 ────────────────────────────────
export function act(S, m, key, x) {                                 // → {go, …} 화면 이동 | {t} 결과 글
  const [k, v] = key.split(':'), n = +v, r = rngOf(S), done = t => { m.dn = 1; m.rp = t; S.rng = r.state(); return { t }; }; const b = S.bids.find(b => b.id === n);
  if (k === 'go') return { go: v }; if (k === 'ps') return { go: 'player', p: n }; if (k === 'talk') return { go: 'talk', p: n }; if (k === 'renew') return { go: 'renew', p: n }; if (k === 'sl') { if (!S.short.includes(n)) S.short.push(n); return done('관심 목록에 넣었다.'); } if (k === 'list') { S.P[n].lst = 1; return done('이적 명단에 올렸다.'); }
  if (k === 'sign') return { go: 'sign', b: n, m }; if (k === 'again') return { go: 'offer', p: b.p, b: n, m }; if (k === 'drop') { if (b) b.st = 'dead'; return done('제안을 철회했다.'); }
  if (k === 'take') { b.fee = b.cf; b.st = 'talk'; m.dn = 1; m.rp = eur(b.cf) + ' 조건을 받아들였다.'; mail(S, 'transfer', S.C[b.to].n + ', 이적료 합의', full(S.P[b.p]) + '의 이적료가 ' + jo(eur(b.fee), '으로', '로') + ' 정해졌다. 이제 선수와 개인 조건을 정할 차례다.', { req: 1, act: [['sign:' + b.id, '계약 협상'], ['drop:' + b.id, '제안 철회']], ref: { p: b.p }, bid: b.id }); return { t: m.rp }; }
  if (k === 'acc' || k === 'rej') return done(reply(S, r, b, k)); if (k === 'neg') { if (x == null) return { go: 'counter', b: n, m }; const t = reply(S, r, b, 'neg', x); if (b.st !== 'ask') return done(t); m.b = t; m.act = [['acc:' + b.id, eur(b.fee) + ' 수락'], ['neg:' + b.id, '더 협상'], ['rej:' + b.id, '거절']]; S.rng = r.state(); return { t }; }
  if (k === 'job') { S.jobs = S.jobs.filter(j => j.c !== n); const t = done(S.C[n].n + '의 감독이 됐다.'); if (my(S)) sack(S, r, 1); S.rng = r.state(); takeJob(S, n); return { t: t.t, go: 'home' }; } if (k === 'nojob') { S.jobs = S.jobs.filter(j => j.c !== n); return done('제안을 거절했다.'); }
  return done('확인했다.');
}
export { wrap, conf, table, rankOf, inSum, exSum, apps, last, freeze, numbers, windowOpen, staffLv, promo, dstr, prizeOf };
