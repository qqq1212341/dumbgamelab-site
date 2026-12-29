// 사람: 회복·훈련·성장·사기·대화·이사회·스태프·유소년.
import { age, caOf, newPlayer, last, full, nice, apps, avgR, prof, roleOf } from './player.js';
import { weights, PERSON, ATTR, GKATTR, STATUS } from '../data/football.js';
import { clamp } from './rng.js';
import { squad, my, join, numbers, caBase, level, newStaff } from './world.js';
import { mail, money, jo } from './money.js';
export const staffOf = (S, c, k) => S.ST.filter(s => s && s.c === c && (k == null || s.k === k));
export const staffLv = (S, c, k, i) => { const v = staffOf(S, c, k); return v.length ? Math.max(...v.map(s => i == null ? s.lv : s.a[i])) : 6; };
export function recover(S) {
  const me = S.me.club, ph = me >= 0 ? staffLv(S, me, 3, 2) : 10, hard = S.tr.int == null ? 1 : S.tr.int;
  for (const p of S.P) { if (!p) continue; const mine = p.c === me; if (p.cond < 100) p.cond = Math.min(100, Math.round((p.cond + (100 - p.cond) * (.17 + p.a[15] * .004) * (mine ? .85 + ph * .015 - (hard - 1) * .12 : 1) + .8) * 10) / 10);
    if (p.inj && p.inj.d <= S.day) { const n = p.inj.n; p.inj = null; p.cond = Math.min(p.cond, 82); if (mine) mail(S, 'player', full(p) + ' 부상 복귀', jo(full(p), '이', '가') + ' ' + n + '에서 회복해 팀 훈련에 합류했다. 경기 감각을 찾는 데 조금 더 시간이 필요하다.', { ref: { p: p.id } }); } }
}
export function step1(S, r, p, d) {                                 // 능력 d 만큼 오르내린다. 어느 칸이 바뀌는지는 자리·훈련 중점이 정한다
  const w = weights(p.m); p.x += d; let n = 0; while (Math.abs(p.x) >= .35 && n++ < 6) {
    const up = p.x > 0, idx = []; for (let i = 0; i < 17; i++) if (up ? p.a[i] < 20 : p.a[i] > 1) idx.push(i); if (!idx.length) break;
    const tf = p.tf, key = tf && tf.role ? roleOf(tf.role).key : null, i = r.wpick(idx, i => up ? .3 + w[i] * w[i] * .2 + (key && key.includes(i) ? 4 : 0) + (tf && tf.at === i ? 9 : 0) : (i >= 14 ? 5 : .5) + (i === 10 || i === 9 || i === 12 ? -.4 : 0));
    const c0 = caOf(p.a, p.m); p.a[i] += up ? 1 : -1; const dc = caOf(p.a, p.m) - c0; p.x -= up ? Math.max(dc, .3) : Math.min(dc, -.3); p.ca = Math.round(caOf(p.a, p.m)); if (p.c === S.me.club) { p.up = (p.up || []).filter(u => S.day - u[2] < 200).slice(-11); p.up.push([i, up ? 1 : -1, S.day]); } }
}
export function growth(S, r, p) {                                   // 한 달치
  const y = age(p, S.day), c = p.c >= 0 ? S.C[p.c] : null, mine = p.c >= 0 && p.c === S.me.club, gap = Math.max(0, p.pa - p.ca), play = p.c < 0 ? .5 : .75 + Math.min(1, p.s.min / Math.max(90, (S.day - (S.end || 330) + 330) * 6)) * .5;
  if (y <= 29 && gap > 0) { let g = gap * (y <= 18 ? .042 : y <= 21 ? .038 : y <= 24 ? .028 : .013) * play * (c ? .72 + c.tf * .028 : .6) * (.8 + p.hp * .02);
    if (mine) { g *= (.86 + staffLv(S, p.c, 1) * .012) * [.8, 1, 1.18][S.tr.int == null ? 1 : S.tr.int] * (p.tf && p.tf.it != null ? [.85, 1, 1.15][p.tf.it] : 1); if (p.mn != null && S.P[p.mn] && S.P[p.mn].c === p.c) g *= 1.1 + S.P[p.mn].a[10] * .008; if (p.inj) g *= .3; }
    step1(S, r, p, g * (.5 + r())); }
  const old = p.m === 0 ? 34 : 31; if (y >= old) step1(S, r, p, -(y - old + 1) * .42 * (.5 + r()) * (1.15 - p.a[15] * .015));
  if (mine) { p.gr = (p.gr || []).slice(-23); p.gr.push(p.ca); }
  if (mine && p.rt && p.rt.pos != null && prof(p, p.rt.pos) < 20 && r() < .75) p.pos[p.rt.pos] = Math.min(20, Math.max(6, prof(p, p.rt.pos)) + r.int(1, y < 23 ? 3 : 2));
}
export const TOPIC = [['pf', '최근 활약 칭찬'], ['pt', '훈련 태도 칭찬'], ['cf', '최근 부진 질책'], ['ct', '훈련 태도 질책'], ['ps', '출전 시간 약속'], ['rs', '며칠 쉬게 하기']];
export function talk(S, r, p, k) {                                  // 1:1 대화. 성격이 반응을 가른다
  if (p.tk && S.day - p.tk < 14) return { ok: 0, t: jo(last(p), '은', '는') + ' 얼마 전에도 불려 왔다며 당황한 표정이다. 며칠 더 지켜보는 편이 낫다.' };
  p.tk = S.day; const f = p.fo.length ? p.fo.slice(-5).reduce((a, b) => a + b, 0) / Math.min(5, p.fo.length) : 6.7, pe = p.pe; let d = 0, t = '';
  const N = last(p);
  if (k === 'pf') { d = f >= 7 ? 1 : f >= 6.6 ? 0 : -1; t = d > 0 ? N + ': 감독님이 알아봐 주시니 힘이 납니다. 계속 보여 드리겠습니다.' : d === 0 ? N + ': 감사합니다. 그래도 더 잘할 수 있습니다.' : N + ': 요즘 제 경기력이 그런 말을 들을 정도는 아닌 것 같은데요.'; }
  else if (k === 'pt') { d = r() < .35 + p.hp * .02 ? 1 : 0; t = d ? N + ': 훈련장에서 한 노력을 보고 계셨군요. 감사합니다.' : N + ': 늘 하던 대로 했을 뿐입니다.'; }
  else if (k === 'cf') { const good = f < 6.7; d = good ? (pe === 0 || pe === 3 || pe === 4 ? 1 : pe === 6 || pe === 5 ? -1 : r() < .5 ? 1 : -1) : -2; t = d > 0 ? N + ': 맞는 말씀입니다. 다음 경기에서 달라진 모습을 보이겠습니다.' : d === -1 ? N + ': 저도 최선을 다하고 있습니다. 조금 서운하네요.' : N + ': 제 활약이 부족했다고요? 받아들이기 어렵습니다.'; }
  else if (k === 'ct') { d = p.hp < 10 ? (r() < .6 ? 1 : -1) : -1; if (d > 0) p.hp = Math.min(20, p.hp + 1); t = d > 0 ? N + ': 제가 느슨했습니다. 훈련부터 다시 잡겠습니다.' : N + ': 훈련은 누구보다 성실히 했다고 생각합니다.'; }
  else if (k === 'ps') { p.pm = S.day + 42; p.un = null; d = 1; t = N + ': 약속을 믿겠습니다. 기회만 주시면 됩니다.'; }
  else { p.cond = Math.min(100, p.cond + 8); d = 0; p.rl = S.day + 3; t = N + ': 며칠 쉬고 나면 몸이 한결 가벼워질 것 같습니다.'; }
  p.mor = clamp(p.mor + d, 0, 6); return { ok: d, t };
}
export function moodWeek(S, r) {                                    // 주마다: 출전 시간·성적·계약에 따른 사기
  const me = S.me.club; if (me < 0) return; const c = S.C[me], win = c.fo.slice(-4).filter(x => x === 'W').length, los = c.fo.slice(-4).filter(x => x === 'L').length;
  for (const p of squad(S, me)) {
    const wk = p.wk || (p.wk = [0, 0]); let d = 0; const share = p.rec ? p.rec.reduce((a, b) => a + b, 0) / Math.max(1, p.rec.length) / 90 : .5, want = [.8, .6, .35, .1, 0][p.st];
    if (win >= 3) d += r() < .35 ? 1 : 0; if (los >= 3) d -= r() < .4 ? 1 : 0;
    if (p.rec && p.rec.length >= 4 && !p.inj) { if (share < want - .3) d -= r() < .45 ? 1 : 0; else if (share > want + .1 && p.mor < 5) d += r() < .25 ? 1 : 0; }
    if (p.mor > 4 && r() < .15) d--; if (p.mor < 3 && share >= want && r() < .3) d++;
    p.mor = clamp(p.mor + d, 0, 6);
    if (p.mor <= 1 && !p.un && p.st <= 2 && r() < .5) { p.un = share < want - .2 ? '출전 시간 부족' : p.w < 1 ? '계약 불만' : '팀 성적'; mail(S, 'player', full(p) + '의 불만', jo(full(p), '이', '가') + ' ' + p.un + ' 문제로 면담을 요청했다. 그대로 두면 이적을 요구할 수 있다.', { ref: { p: p.id }, act: [['talk:' + p.id, '대화하기']] }); }
    if (p.pm && S.day > p.pm) { if (share < want - .25) { p.un = '지켜지지 않은 약속'; p.mor = 0; mail(S, 'player', full(p) + ' 이적 요청', jo(full(p), '은', '는') + ' 출전 시간 약속이 지켜지지 않았다며 이적 명단에 올려 달라고 요구했다.', { ref: { p: p.id }, act: [['list:' + p.id, '이적 명단에 올리기'], ['talk:' + p.id, '대화하기']] }); p.wt = 1; } p.pm = 0; }
    if (p.un && p.mor >= 4) p.un = null;
  }
}
// ── 이사회 ────────────────────────────────────
export function newBoard(S) {
  const c = my(S), L = S.L.find(l => l.id === c.lg), ord = L.cl.slice().sort((a, b) => S.C[b].rep - S.C[a].rep), k = ord.indexOf(c.id) + 1, n = ord.length;
  const top = L.tier === 1, tg = k <= 2 ? 1 : k <= 5 ? Math.min(4, n) : k <= n * .55 ? Math.ceil(n / 2) : k <= n * .8 ? n - (top ? 4 : 5) : n - 3;
  const txt = tg === 1 ? '리그 우승' : tg <= 4 ? (top ? '4위 안에 들기' : '승격 경쟁') : tg <= n / 2 ? '중상위권' : tg <= n - 4 ? '중위권 안착' : '강등 피하기';
  S.board = { tg, txt, cup: k <= 4 ? 3 : k <= n / 2 ? 2 : 1, v: { lg: 60, cup: 60, fin: 60, tr: 60, fan: 60, sq: 60 }, req: {}, warn: 0 };
}
export const CUPTG = ['', '첫 경기 승리', '8강 진출', '준결승 진출'];
export const conf = S => { const v = S.board.v; return Math.round(v.lg * .45 + v.cup * .1 + v.fin * .12 + v.tr * .1 + v.fan * .13 + v.sq * .1); };
export const CONFW = v => v >= 85 ? '매우 만족' : v >= 70 ? '만족' : v >= 50 ? '보통' : v >= 32 ? '불안' : v >= 18 ? '위태로움' : '경질 직전';
export function boardMonth(S, rank, played, R) {
  const B = S.board, c = my(S); if (!B) return; const n = S.L.find(l => l.id === c.lg).cl.length, w = clamp(played / R * 1.6, .15, 1), diff = B.tg - rank; const goal = clamp(62 + diff * (diff > 0 ? 9 : 5.2) * (20 / n), 2, 100);
  B.v.lg += (goal - B.v.lg) * w * .7; const F = c.bal; B.v.fin = clamp(B.v.fin + (F > c.wb * 4 ? 3 : F < 0 ? -12 : 0), 0, 100); const s = squad(S, c.id), un = s.filter(p => p.mor <= 1).length; B.v.sq = clamp(66 + s.reduce((a, p) => a + p.mor - 3, 0) / Math.max(1, s.length) * 14 - un * 3, 0, 100); B.v.fan += (clamp(B.v.lg + (c.fo.slice(-5).filter(x => x === 'W').length - 2) * 9, 0, 100) - B.v.fan) * .5; for (const k in B.v) B.v[k] = Math.round(B.v[k]);
}
export const REQ = [
  ['tb', '이적 예산 추가', '선수 영입에 쓸 돈을 더 받는다.'], ['wb', '급여 예산 추가', '주급 총액 한도를 올린다.'], ['time', '시간을 더 달라', '성적이 오를 때까지 기다려 달라고 한다.'],
  ['std', '경기장 확장', '관중석을 늘린다. 공사비가 든다.'], ['tf', '훈련 시설 개선', '선수 성장이 빨라진다.'], ['yf', '유소년 시설 개선', '더 좋은 유망주가 올라온다.'], ['aff', '제휴 구단 찾기', '유망주를 임대 보낼 구단과 손잡는다.'], ['quit', '사임', '감독 자리에서 물러난다.'],
];
export function boardAsk(S, r, k) {
  const B = S.board, c = my(S), v = conf(S); if (k !== 'quit' && B.req[k] && S.day - B.req[k] < 90) return [0, '이사회는 얼마 전에 이미 답을 드렸다고 했다. 석 달은 지나야 다시 이야기할 수 있다.'];
  B.req[k] = S.day; const cost = { std: c.cap * 420, tf: 90000 * Math.exp(c.tf * .22), yf: 80000 * Math.exp(c.yf * .22) }[k] || 0, yes = v > 55 && r() < (v - 25) / 80 && c.bal > cost * 1.5;
  if (k === 'tb') { if (!yes) return [0, '지금은 추가로 내줄 돈이 없다고 했다. 이미 있는 예산 안에서 해결하길 바란다.']; const x = nice(Math.max(c.bal * .12, 50000)); c.tb += x; return [1, '이적 예산이 늘어났다.', x]; }
  if (k === 'wb') { if (!yes) return [0, '급여 총액은 지금 수준을 지켜 달라고 했다.']; c.wb = nice(c.wb * 1.1); return [1, '급여 예산이 10% 늘었다.']; }
  if (k === 'time') { if (v > 55) return [1, '이사회는 감독을 믿고 있다. 걱정할 필요가 없다고 했다.']; if (r() < .55) { B.v.lg = Math.max(B.v.lg, 45); B.warn = 0; return [1, '이사회가 조금 더 지켜보기로 했다. 다음 몇 경기가 중요하다.']; } return [0, '이사회는 기다릴 만큼 기다렸다는 반응이다.']; }
  if (k === 'aff') { if (v < 45) return [0, '지금은 제휴를 논의할 때가 아니라고 했다.']; c.aff = (c.aff || 0) + 1; c.yf = Math.min(20, c.yf + 1); return [1, '이사회가 제휴 구단을 찾아 계약을 맺었다. 유망주를 보내고 받기 쉬워진다.']; }
  if (!yes) return [0, '비용이 부담스럽다며 이번에는 어렵다고 했다.'];
  money(S, 'run', cost); if (k === 'std') { c.cap = nice(c.cap * 1.12); return [1, '경기장 확장이 승인됐다. 수용 인원이 ' + c.cap.toLocaleString('en-US') + '명으로 늘어난다.']; } c[k] = Math.min(20, c[k] + 1); return [1, k === 'tf' ? '훈련 시설 개선이 승인됐다.' : '유소년 시설 개선이 승인됐다.'];
}
// ── 유소년 ────────────────────────────────────
export function youth(S, r, c, n, mine) {
  const got = []; for (let i = 0; i < n; i++) { const pos = r.pick([0, 1, 2, 2, 3, 5, 8, 8, 10, 11, 12, 13, 13]), base = caBase(c.rep); const p = newPlayer(r, S.P.length, { nat: r() < .88 ? c.nat : r.pick(['BR', 'FR', 'NG', 'AR', 'ES', 'KR']), pos, ca: clamp(base - 46 + c.yf * .9 + r.g(0, 8), 22, 120), age: r.int(15, 17), day: S.day, pa: Math.round(clamp(base - 14 + c.yf * 1.3 + r.g(0, 17), 45, 197)) }); p.st = 3; if (mine) p.rs = 1; p.yh = 1; join(S, r, p, c, 3); got.push(p); }
  numbers(S, c); return got;
}
export const coachView = (S, p) => {                                // 코치 리포트: 장단점
  const w = weights(p.m), n = p.m === 0 ? GKATTR : ATTR, name = i => i < 7 && p.m === 0 ? n[i] : ATTR[i], l = p.a.map((v, i) => [v, i, w[i]]).filter(x => x[2] >= 3).sort((a, b) => b[0] - a[0]); const mine = my(S), ref = mine ? level(S, mine.id) : 100, y = age(p, S.day), pro = [], con = [];
  for (const [v, i] of l.slice(0, 3)) if (v >= 11) pro.push(jo(name(i), '이', '가') + (v >= 16 ? ' 아주 뛰어나다.' : v >= 13 ? ' 좋다.' : ' 괜찮은 편이다.')); for (const [v, i] of l.slice(-2)) if (v <= 11) con.push(jo(name(i), '이', '가') + (v <= 7 ? ' 많이 부족하다.' : ' 아쉽다.'));
  if (p.a[10] >= 15) pro.push('동료를 이끄는 힘이 있다.'); if (p.hc >= 16) pro.push('시즌 내내 경기력이 고르다.'); if (p.hc <= 8) con.push('경기마다 기복이 있다.'); if (p.hi >= 14) con.push('부상이 잦은 편이다.'); if (p.hi <= 4) pro.push('좀처럼 다치지 않는다.'); if (y < 23 && p.pa - p.ca > 25) pro.push('앞으로 크게 성장할 수 있다.'); if (y >= 32) con.push('나이가 있어 몸이 점점 느려질 것이다.'); if (Math.min(...p.ft) >= 15) pro.push('양발을 모두 잘 쓴다.');
  const d = p.ca - ref; return { pro, con, sum: d > 14 ? '우리 팀에서 단연 돋보일 선수다.' : d > 4 ? '주전으로 뛰기에 충분하다.' : d > -8 ? '주전 경쟁을 할 수 있는 수준이다.' : d > -22 ? '교체 자원으로 쓸 만하다.' : '아직 우리 1군에서 뛰기에는 이르다.', pe: PERSON[p.pe], st: STATUS[p.st] };
};
export function hireStaff(S, r, s) { const c = my(S); s.c = c.id; s.ex = S.day + 730; }
export { newStaff, apps, avgR, nice };
