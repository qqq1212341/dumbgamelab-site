// 무패 도전 화면: 고르기(오늘·자유) → 열한 번 뽑기 → 38경기 → 결과 카드. 규칙은 sim/draft.js
import { G, $, reg, go, draw, top, dlg, close, esc, crest, face, flag, btn, kv, ic, pic, toast } from './core.js';
import { posY } from './tactics.js';
import { POS } from '../data/football.js';
import { rateAt } from '../sim/player.js';
import * as D from '../sim/draft.js';
import * as store from '../store.js';
import { shareCard, shareLink } from './sharecard.js';
import { track } from '../track.js';
import { askNames } from './names.js';
import { offer } from './shop.js';
import { SHOP } from '../config-shop.js';
import { rerolls } from '../shop.js';
import { draftDone, draftLeft } from '../hooks.js';
import { sfx } from '../sfx.js';
const u = () => G.ui.df || (G.ui.df = { ph: 'menu' });
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export const dayText = n => Math.floor(n / 100) % 100 + '월 ' + n % 100 + '일';
const pals = () => D.parseNames(store.opt.get().pals);
// 받은 도전장: ?c=씨앗&r=승.무.패
let inv = null; { const q = new URLSearchParams(location.search), c = Math.floor(+q.get('c')), r = String(q.get('r') || '').split('.').map(Number); if (c > 0 && c < 2147483647) inv = { c, r: r.length === 3 && r.every(x => x >= 0 && x <= 38 && x % 1 === 0) && r[0] + r[1] + r[2] === 38 ? { w: r[0], d: r[1], l: r[2] } : null }; }
export const landing = () => inv || new URLSearchParams(location.search).has('d') ? 'draft' : 'title';
if (inv) track('link_open', { has_record: inv.r ? 1 : 0 });
const beat = (z, r) => D.better({ l: z.l, pts: z.pts }, { l: r.l, pts: r.w * 3 + r.d });
const mode = t => t.day ? 'day' : t.inv ? 'link' : 'free';
const rec = () => store.opt.get().df || { n: 0, ub: 0 };
const line = r => r.w + '승 ' + r.d + '무 ' + r.l + '패';
const slotName = i => POS[u().d.sl[i][0]][0];
const alive = t => top() && top().n === 'draft' && G.ui.df === t;
function board() {
  const t = u(), d = t.d, open = t.pick ? D.fits(d, t.pick) : [];
  return '<div class="board df">' + d.sl.map((s, i) => { const p = d.xi[i], c = 'style="left:' + Math.max(9, Math.min(91, s[1] * 100)) + '%;top:' + posY[s[0]] + '%"', on = open.includes(i);
    return p ? '<div class="tk' + (t.put === i ? ' put' : '') + '" ' + c + '>' + '<span class="tkf" style="--cc:' + (d.S.C[p.c] ? d.S.C[p.c].a : '#b9a98a') + '">' + face(p) + '</span>' + (t.ph === 'end' ? (d.run.st[i][0] ? '<em>' + d.run.st[i][0] + '골</em>' : '') : '<em>' + D.show(rateAt(p, s[0])) + '</em>') + '<b>' + esc(D.called(d, p)) + '</b></div>' : '<button class="tk emp' + (on ? ' on' : '') + '" ' + c + (on ? ' data-a="dput:' + i + '"' : ' disabled') + '><span>' + slotName(i) + '</span>' + (on ? '<b>' + D.show(rateAt(t.pick, s[0])) + '</b>' : '') + '</button>'; }).join('') + '</div>';
}
const meter = () => { const d = u().d, p = D.power(d); return '<div class="dfm"><span>팀 평점 <b>' + (d.n ? D.show(p.all) : '-') + '</b></span><span>공격 <b>' + (d.n ? D.show(p.atk) : '-') + '</b></span><span>수비 <b>' + (d.n ? D.show(p.def) : '-') + '</b></span><span>호흡 <b class="gr">' + D.chem(d) + '</b></span></div>'; };
const head = t => '<header class="hd" style="--cc:#1d1a16;color:#fffaee"><button class="bk" data-a="dquit" aria-label="뒤로">' + ic('back') + '</button><div class="tt"><b>' + t + '</b></div></header>';
const VW = {
  menu() { const r = rec(), t = today(), done = r.day === t && r.res, f = pals(), row = (a, k, i, h, sub, cls = '') => '<button class="md6 ' + cls + '" data-a="' + a + '">' + pic(k, i) + '<span><b>' + h + '</b><small>' + sub + '</small></span></button>'; return head('무패 도전') + '<div class="bd sc"><div class="pn let dfi">' + pic('scene', 5) + '<p>구단을 열한 번 뽑아 한 명씩 데려오고, 그 팀으로 38경기를 치릅니다.</p></div>' +
    (inv ? row('dgo:link', 'scene', 1, '받은 도전장', (inv.r ? '친구 기록 ' + line(inv.r) + ' · ' : '') + '친구와 똑같은 구단이 나옵니다', 'on') : '') +
    row(done ? 'dlook' : 'dgo:day', 'place', 0, '오늘의 도전', done ? dayText(t) + ' 기록 ' + line(r.res) + ' · 내일 새 도전이 열립니다' : dayText(t) + ' · 모두 같은 구단 · 하루 한 번', inv ? '' : 'on') +
    row('dgo:free', 'place', 6, '자유 도전', '매번 다른 구단 · 몇 번이든') + row('dnames', 'place', 8, '친구 이름 넣기', f.length ? esc(f.slice(0, 2).join(', ')) + (f.length > 2 ? ' 외 ' + (f.length - 2) + '명이' : (f.length > 1 ? ' 두 명이' : ' 한 명이')) + ' 뜁니다' : '친구가 선수로 뜁니다 · 열한 명까지') +
    '<div class="pn ph">' + kv('최고 기록', r.best ? line(r.best) + ' · ' + r.best.rk + '위' : '아직 없음') + kv('무패 우승', r.ub + '번') + kv('도전', r.n + '번') + '</div></div>'; },
  pick() { const t = u(), d = t.d, c = d.S.C[d.club]; return board() + '<div class="col">' + '<div class="dfc" id="dfc">' + crest(c, 'dfx') + '<span class="nm"><small>' + (t.pick ? '경기장에서 밝은 자리를 고르세요' : d.names.length ? '이번에 뛸 사람: ' + esc(d.names[0]) : '한 명을 데려오세요') + '</small><b>' + esc(c.n) + '</b></span>' + btn('droll', d.re ? '다시 뽑기 ' + d.re : '한 번 더', '', t.spin) + '</div>' +
    '<div class="dfl' + (t.spin ? ' wait' : '') + '">' + d.cand.map(p => { const f = D.fits(d, p), g = D.gain(d, p); return '<button class="rw' + (t.pick === p ? ' sel' : '') + '" data-a="dpick:' + p.id + '">' + face(p) + '<span class="nm"><b>' + esc(D.fullName(d, p)) + '</b><small>' + flag(p.nat) + ' ' + [...new Set(f.map(slotName))].join(', ') + '</small></span>' + (g ? '<span class="tg g">호흡 +' + g + '</span>' : '') + '<b class="dfr">' + D.show(rateAt(p, d.sl[f[0]][0])) + '</b></button>'; }).join('') + '</div>' + meter() + '</div>'; },
  ready() { return board() + '<div class="col dfe"><h2>열한 명이 모였다</h2>' + meter() + '<p class="mu">스무 팀 리그에서 홈과 원정 38경기를 치릅니다. 75분에 비기고 있으면 최대 세 번까지 승부를 걸지 지킬지 직접 정합니다.</p>' + btn('dstart', '시즌 시작', 'p') + '</div>'; },
  run() { return board() + '<div class="col">' + '<div class="dfh" id="dfh">' + stat() + '</div>' + cells() + '<div class="dfb" id="dfb">' + (u().mom ? moment() : lastLine()) + '</div></div>'; },
  end() { const t = u(), z = t.z; return board() + '<div class="col dfe"><div class="dfr2 ' + (z.l ? '' : 'win') + '"><h2>' + z.g + '</h2><div class="dfbig">' + line(z) + (t.inv && t.inv.r ? '<small class="' + (beat(z, t.inv.r) ? 'gr' : 'mu') + '">' + (beat(z, t.inv.r) ? '친구 기록을 넘었다' : '친구 기록 ' + line(t.inv.r)) + '</small>' : '') + '</div></div>' + cells() + (z.bad ? '<p class="dfbad">' + z.bad.n + '번째 경기, ' + badText(t.d, z.bad) + '</p>' : '') + '<div class="pn ph">' + kv('순위', z.rk + '위') + kv('승점', z.pts) + kv('득점과 실점', z.gf + ' : ' + z.ga) + kv('최다 득점', esc(D.called(t.d, z.top[0])) + ' ' + z.top[1]) + kv('최다 도움', esc(D.called(t.d, z.ast[0])) + ' ' + z.ast[1]) + kv('최장 무패', z.run + '경기') + '</div><div class="ln2">' + btn('dshare', ic('trophy') + '자랑하기', 'p grow') + btn('dsend', '도전장 보내기', 'grow') + '</div>' + btn('dgo:free', '다시 도전') + '</div>'; }
};
const badText = (d, b) => esc(D.called(d, b.p)) + ' 때문에 무패가 깨졌다: ' + b.why;
const cells = () => { const L = u().d.run.log; let o = ''; for (let i = 0; i < 38; i++) o += '<i class="' + (L[i] ? L[i].w : '') + '">' + (L[i] ? { W: '승', D: '무', L: '패' }[L[i].w] : i + 1) + '</i>'; return '<div class="dfw" id="dfw">' + o + '</div>'; };
const stat = () => { const R = u().d.run, t = R.tb[0], e = R.log[R.log.length - 1], no = !R.log.some(x => x.w === 'L'); return '<b>' + line({ w: t[0], d: t[1], l: t[2] }) + '</b><span>' + (e ? e.rk + '위' : '개막') + '</span><span class="tg ' + (no ? 'g' : 'r') + '">' + (no ? '무패 행진' : '무패 끝') + '</span>'; };
const lastLine = () => { const d = u().d, L = d.run.log, e = L[L.length - 1]; if (!e) return '<span class="mu">개막전을 기다리는 중</span>'; const c = d.S.C[e.op], b = d.run.bad; if (b && b.n === L.length) return '<b class="dfsc L">' + e.x + ' - ' + e.y + '</b><span class="nm"><small>' + L.length + '번째 경기 · ' + esc(c.n) + '</small><b class="wrap">' + badText(d, b) + '</b></span>'; return crest(c, 'dfx') + '<span class="nm"><small>' + L.length + '번째 경기 · ' + (e.home ? '홈' : '원정') + '</small><b>' + esc(c.n) + '</b></span><b class="dfsc ' + e.w + '">' + e.x + ' - ' + e.y + '</b>'; };
function moment() { const d = u().d, R = d.run, m = R.mom, c = d.S.C[R.tm[m.op].c], o = k => { const [w, x, l] = D.odds(R, k); return '<small>이김 ' + w + '% · 비김 ' + x + '% · 짐 ' + l + '%</small>'; };
  return '<div class="dfmm"><div class="ln2">' + crest(c, 'dfx') + '<span class="nm"><small>' + (R.i + 1) + '번째 경기 · ' + (m.home ? '홈' : '원정') + ' · 75분</small><b>' + esc(c.n) + '</b></span><b class="dfsc D">' + m.x + ' - ' + m.y + '</b></div><div class="g2"><button class="bt d dfg" data-a="dplan:go"><b>승부를 건다</b>' + o('go') + '</button><button class="bt p dfg" data-a="dplan:keep"><b>지킨다</b>' + o('keep') + '</button></div></div>'; }
// 구단 문장이 빠르게 돌다가 멈춘다
function spin() {
  const t = u(), d = t.d; t.spin = 1; t.pick = null; draw(); let n = 0; const gaps = [50, 50, 50, 55, 60, 70, 80, 95, 115, 140, 170];
  const f = () => { if (!alive(t) || t.ph !== 'pick') return; const box = $('#dfc'); if (n < gaps.length && box) { const c = d.S.C[d.pool[(d.n * 5 + d.k * 3 + n * 7) % d.pool.length]]; box.querySelector('.dfx').outerHTML = crest(c, 'dfx'); box.querySelector('.nm b').textContent = c.n; setTimeout(f, gaps[n++]); } else { t.spin = 0; draw(); const b = $('#dfc'); if (b) b.classList.add('hit'); } }; f();
}
function play(t) {
  if (!alive(t) || t.ph !== 'run' || t.mom) return; const o = D.step(t.d); if (o.k === 'mom') { t.mom = 1; return draw(); } if (o.k === 'end') return finish(t);
  after(t, o.e);
}
function after(t, e) {
  const first = e.w === 'L' && t.d.run.log.filter(x => x.w === 'L').length === 1; $('#dfh').innerHTML = stat(); const c = $('#dfw').children[t.d.run.i - 1]; c.className = e.w + ' new'; c.textContent = { W: '승', D: '무', L: '패' }[e.w]; $('#dfb').innerHTML = lastLine();
  if (e.k && e.w === 'W') sfx('goal'); else if (first || e.k && e.w === 'L') sfx('goal_against'); else sfx('kick'); setTimeout(() => play(t), first ? 2600 : e.k ? 900 : 170);
}
function finish(t) {
  const z = t.z = D.result(t.d), o = store.opt.get(), r = o.df || { n: 0, ub: 0 }, s = { w: z.w, d: z.d, l: z.l, rk: z.rk, pts: z.pts, g: z.g }; r.n++; if (!z.l && z.rk === 1) r.ub++; t.best = D.better(s, r.best); if (t.best) r.best = s; if (t.day) { r.day = t.day; r.res = s; } o.df = r; store.opt.set(o);
  track('draft_done', { mode: mode(t), wins: z.w, draws: z.d, losses: z.l, rank: z.rk, unbeaten: z.l ? 0 : 1, friends: t.pals, tries: r.n }); t.ph = 'end'; sfx('whistle_end'); setTimeout(() => { if (alive(t)) { draw(); if (!z.l || z.rk === 1) sfx('win'); draftDone(z); if (t.best && r.n > 1) toast('최고 기록을 새로 썼습니다.'); } }, 500);
}
const leave = () => { const t = u(); if (t.ph === 'menu') { G.ui.df = null; G.stack = []; go('title'); } else if (t.ph === 'end' || !t.d.n) { if (t.ph === 'end') draftLeft(); G.ui.df = null; draw(); } else dlg('도전 그만두기', '<p>지금까지 뽑은 선수가 사라집니다. 그만둘까요?</p>', btn('close', '계속하기', 'p') + btn('dmenu', '그만두기', 'd')); };
reg('draft', { full: 1, bk: () => { leave(); return 1; }, v: () => { const t = u(); return t.ph === 'menu' ? '<div class="wz">' + VW.menu() + '</div>' : '<div class="wz">' + head({ pick: '선수 뽑기 ' + Math.min(11, t.d.n + 1) + ' / 11', ready: '열한 명 완성', run: '38경기', end: '결과' }[t.ph]) + '<div class="dfz sc">' + VW[t.ph]() + '</div></div>'; },
  a: {
    dquit: leave, dmenu() { close(); G.ui.df = null; draw(); },
    dgo(k) { if (u().ph === 'end') draftLeft(); const day = k === 'day' ? today() : 0; if (day && rec().day === day) return; const l = k === 'link' ? inv : null, f = pals(), seed = day || (l ? l.c : 100000000 + Math.floor(Math.random() * 9e8)); G.ui.df = { ph: 'pick', day, inv: l, pals: f.length, d: D.newDraft(seed, f) }; u().d.re += rerolls(); close(); track('business_start', {}); track('draft_start', { mode: mode(u()), friends: f.length }); spin(); },
    dnames() { askNames(store.opt.get().pals || '', v => { const f = D.parseNames(v), o = store.opt.get(); o.pals = f.join(', '); store.opt.set(o); track('names_set', { friends: f.length }); draw(); }); },
    dsend() { const t = u(); track('share_tap', { kind: 'link', mode: mode(t), friends: t.pals }); shareLink(t.d, t.z); },
    dlook() { const r = rec().res; dlg('오늘의 기록', '<div class="dfbig">' + line(r) + '</div>' + kv('결과', r.g) + kv('순위', r.rk + '위') + kv('승점', r.pts), btn('close', '닫기') + btn('dgo:free', '자유 도전', 'p')); },
    droll() { const t = u(); if (t.spin) return; if (D.reroll(t.d)) return spin(); offer({ t: '한 번 더 뽑기', b: D.rollOdds(t.d), n: SHOP.cost.reroll, item: 'reroll', ad: 1, f() { if (!alive(t) || t.ph !== 'pick') return; t.d.re++; D.reroll(t.d); spin(); } }); },
    dpick(id) { const t = u(); if (t.spin) return; const p = t.d.S.P[+id], f = D.fits(t.d, p); t.pick = p; const kinds = new Set(f.map(slotName)); if (kinds.size === 1) return put(t, f[0]); draw(); },
    dput(i) { put(u(), +i); }, dstart() { const t = u(); D.season(t.d); t.ph = 'run'; t.put = null; draw(); setTimeout(() => play(t), 700); },
    dplan(k) { const t = u(); if (!t.mom) return; t.mom = 0; const o = D.decide(t.d, k); $('#dfb').innerHTML = lastLine(); after(t, o.e); },
    dshare() { const t = u(); track('share_tap', { kind: 'card', mode: mode(t), friends: t.pals }); shareCard(t.d, t.z, t.day ? dayText(t.day) + ' 도전' : t.inv ? '친구 도전장' : '자유 도전'); }
  } });
function put(t, i) { if (!t.pick || !D.take(t.d, t.pick, i)) return; t.put = i; t.pick = null; if (t.d.n < 11) spin(); else { t.ph = 'ready'; draw(); } }
