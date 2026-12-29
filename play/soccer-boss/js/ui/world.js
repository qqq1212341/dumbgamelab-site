import { G, go, reg, top, draw, close, menu, btn, esc, empty, crest, face, flag, nameOf, tabs, kv, form } from './core.js';
import { POS, FORMS, STYLES } from '../data/football.js';
import { my, squad, league, natName } from '../sim/world.js';
import { apps, avgR, age } from '../sim/player.js';
import { comp, promo, table, byDay, agg } from '../sim/comps.js';
import { eur, dstr, dfull, dow } from '../sim/money.js';

const current = () => top().p;
const headings = ['리그 순위','컵 대회','결과와 일정','개인 순위','이적 소식','역대 우승'];
const refresh = () => { close(); draw(0); };
const choose = (S,u) => u.lg || (my(S) && my(S).lg) || S.L[0].id;
const cup = (S,u) => comp(S,u.cup) || comp(S,'C' + (my(S) ? my(S).nat : 'EN'));
const club = (S,id) => S.C[id] ? esc(S.C[id].n) : '무소속';
const compName = (S,id) => id === 'FR' ? '친선 경기' : comp(S,id).n;
const leagueBtn = (S,u) => btn('wpick:lg',league(S,choose(S,u)).ko + ' ▾','on');
const list = (tools,body) => '<div class="spx col grow">' + (tools ? '<div class="ln2">' + tools + '</div>' : '') + '<div class="sc pn">' + body + '</div></div>';
const header = (t,r = '') => '<div class="bh">' + t + '<span class="r">' + r + '</span></div>';
const compIds = (S,k) => S.K.filter(l => k === 'lg' ? l.t === 'lg' : k === 'cup' ? l.t !== 'lg' : true);
const actions = {
  wleague(lg) { go('league',{lg}); },
  wpick(k) {
    const S = G.S, options = compIds(S,k).map(l => ['wset:' + k + ':' + l.id,l.n]);
    if (k === 'filter') options.unshift(['wset:filter:','모든 대회'],['wset:filter:FR','친선 경기']);
    menu('대회 선택', options);
  },
  wset(v) { const [k,id] = v.split(':'), u = current(); u[k] = id; u.tab = 0; u.offset = 0; delete u.date; refresh(); },
  wtab(v) { current().tab = +v; current().offset = 0; refresh(); },
  wday(v) { current().date = +v; refresh(); },
  wnext(v) { current().offset += +v; refresh(); },
  wdates() { menu('경기일',dates(G.S,current()).map(d => ['wday:' + d,dfull(d),d === current().date ? 'on' : ''])); }
};
function paginate(u,items) {
  u.offset = Math.min(u.offset || 0,Math.max(0,Math.ceil(items.length / 60) - 1));
  const start = u.offset * 60;
  const tools = items.length <= 60 ? '' : btn('wnext:-1','이전','',!start) + btn('wnext:1','다음','',start + 60 >= items.length);
  return [items.slice(start,start + 60),tools];
}
function world(n,i,view) {
  reg(n,{ g:'world', t:S => S.sn + '/' + String(S.sn + 1).slice(-2) + ' 시즌', s:() => headings[i], a:actions, v:view });
}
function standings(S,K,g) {
  const ids = table(S,K.id,g), L = league(S,K.id);
  const upper = L && S.L.find(l => l.nat === L.nat && l.tier === 1);
  const down = L && S.L.some(l => l.nat === L.nat && l.tier === 2);
  const n = upper && promo(upper.cl.length);
  const zones = i => !L ? i < 2 ? 'gr' : '' : L.tier === 2 ? i < n - 1 ? 'gr' : i < n + 3 ? 'or' : '' :
    i < (['EN1','IT1','ES1','DE1'].includes(L.id) ? 5 : 4) ? 'gr' : down && i >= ids.length - n ? 're' : '';
  const head = '<div class="th spx-table">' + ['순위','팀','경기','승','무','패','득점','실점','득실','승점','최근 5경기'].map(x => '<span>' + x + '</span>').join('') + '</div>';
  const rows = ids.map((id,i) => {
    const a = K.tb[id], c = S.C[id];
    return '<button class="rw spx-table' + (id === S.me.club ? ' my' : '') + '" data-a="club:' + id + '"><strong class="' + zones(i) + '">' + (i + 1) +
      '</strong><b class="nm">' + crest(c) + esc(c.n) + '</b>' + a.slice(0,6).concat(a[4] - a[5]).map(v => '<span>' + v + '</span>').join('') +
      '<b>' + a[6] + '</b>' + form(c.fo) + '</button>';
  }).join('');
  return head + (L ? '<div class="sc pn spx-ranks">' + rows + '</div>' : rows);
}
world('league',0,(S,u) => {
  const id = choose(S,u), L = league(S,id);
  const legend = L.tier === 2 ? '<b class="gr">자동 승격</b> · <b class="or">승격 플레이오프</b>' :
    '<b class="gr">대륙 대회</b>' + (S.L.some(l => l.nat === L.nat && l.tier === 2) ? ' · <b class="re">강등</b>' : '');
  return '<div class="spx col grow spx-league"><div class="ln2">' + leagueBtn(S,u) + '<span class="grow"></span>' + legend + '</div>' +
    standings(S,comp(S,id)) + '</div>';
});
const score = f => f.g ? f.g.join(' – ') + (f.p ? '<small>승부차기 ' + f.p.join('–') + '</small>' : f.et ? '<small>연장</small>' : '') : '예정';
const round = f => f.lb || (f.gr != null ? String.fromCharCode(65 + f.gr) + '조 ' : '') + (f.rd ? f.rd + '라운드' : '');
function fixture(S,f) {
  const tag = f.g ? 'button' : 'div', compact = top().n === 'club';
  return '<' + tag + ' class="rw' + ([f.h,f.a].includes(S.me.club) ? ' my' : '') + '"' + (f.g ? ' data-a="fx:' + f.i + '"' : '') + '>' +
    (compact ? '' : '<span class="spx-money mu">' + dstr(f.d) + '</span>') + '<span class="spx-pair"><span class="nm" style="text-align:right">' + club(S,f.h) + '</span>' + crest(S.C[f.h]) +
    '</span><strong class="spx-score">' + score(f) + '</strong><span class="spx-pair">' + crest(S.C[f.a]) + '<span class="nm">' + club(S,f.a) +
    '</span></span>' + (compact ? '' : '<span class="mu" style="width:16rem">' + round(f) + '</span>') + '</' + tag + '>';
}
const ordered = (S,fn) => S.FX.filter(fn).sort((a,b) => a.d - b.d);
world('cups',1,(S,u) => {
  const K = cup(S,u), fx = ordered(S,f => f.c === K.id);
  const tools = btn('wpick:cup',K.n + ' ▾','on') + (K.gr ? tabs(['대진','조별 순위'],u.tab || 0,'wtab') : '');
  if (K.gr && u.tab) return list(tools,K.gr.map((a,i) => header(String.fromCharCode(65 + i) + '조','상위 2팀 진출') + standings(S,K,i)).join(''));
  const groups = [...new Set(fx.map(f => f.lb || f.rd + '라운드'))];
  return list(tools,groups.reverse().map(t => header(t) + fx.filter(f => (f.lb || f.rd + '라운드') === t).map(f => fixture(S,f)).join('')).join('') || empty('대진 추첨 전입니다.'));
});
const dates = (S,u) => [...new Set(S.FX.filter(f => !u.filter || u.filter === f.c).map(f => f.d))].sort((a,b) => a - b);
world('results',2,(S,u) => {
  const days = dates(S,u);
  if (!days.includes(u.date)) u.date = days.find(d => d >= S.day);
  if (u.date == null) u.date = days[days.length - 1];
  const filter = btn('wpick:filter',(u.filter ? compName(S,u.filter) : '모든 대회') + ' ▾','on');
  if (u.date == null) return list(filter,empty('등록된 경기 없음'));
  const i = days.indexOf(u.date), fx = byDay(S,u.date).filter(f => !u.filter || f.c === u.filter);
  const date = btn('wday:' + days[i - 1],'이전','',!i) + btn('wdates',dfull(u.date) + ' (' + dow(u.date) + ')') + btn('wday:' + days[i + 1],'다음','',i === days.length - 1);
  return list(filter + '<span class="grow"></span>' + date,[...new Set(fx.map(f => f.c))].map(id =>
    header(compName(S,id)) + fx.filter(f => f.c === id).map(f => fixture(S,f)).join('')).join(''));
});
world('leaders',3,(S,u) => {
  const L = league(S,choose(S,u)), j = u.tab || 0, stat = s => [s.g,s.as,avgR(s),s.cs][j];
  const players = L.cl.reduce((a,id) => a.concat(squad(S,id)),[]).filter(p => stat(p.s) && (j !== 3 || p.m === 0)).sort((a,b) => stat(b.s) - stat(a.s) || apps(a.s) - apps(b.s));
  const [ps,nav] = paginate(u,players);
  u.ids = players.map(p => p.id);
  return list(leagueBtn(S,u) + tabs(['득점','도움','평점','클린시트'],j,'wtab') + nav,header('소속 선수 · 시즌 전체 대회','출전 / 기록') +
    (ps.map((p,i) => '<button class="rw" data-a="ps:' + p.id + '"><span class="spx-num">' + (i + 1) + '</span>' + face(p) + '<span class="nm">' + nameOf(p) +
      '</span>' + crest(S.C[p.c]) + '<span class="nm">' + club(S,p.c) + '</span><span class="spx-num">' + apps(p.s) + '</span><b class="spx-num ye">' +
      (j === 2 ? stat(p.s).toFixed(2) : stat(p.s)) + '</b></button>').join('') || empty('아직 기록이 없습니다.')));
});
world('moves',4,(S,u) => {
  const all = S.hist.tm.slice();
  if (u.tab) all.sort((a,b) => b[5] - a[5]);
  const [rows,nav] = paginate(u,all);
  u.ids = [...new Set(rows.map(a => a[1]))];
  return list(tabs(['최근 이적','최고 이적료'],u.tab || 0,'wtab') + nav,rows.map(([d,id,n,fr,to,x,l]) =>
    '<div class="rw"><span class="mu spx-money">' + dstr(d) + '</span>' + (S.P[id] ? '<button class="nm spx-link" data-a="ps:' + id + '">' + esc(n) + '</button>' : '<span class="nm">' + esc(n) + '</span>') +
    '<span class="nm">' + club(S,fr) + '</span> → ' + crest(S.C[to]) + '<span class="nm">' + club(S,to) + '</span><b class="spx-money ye">' + (l ? '임대' : x ? eur(x) : '자유 계약') + '</b></div>').join('') || empty('아직 이적 기록이 없습니다.'));
});
world('history',5,(S,u) => list(btn('wpick:history',(u.history ? compName(S,u.history) : '모든 대회') + ' ▾') + (u.history ? btn('wset:history:','전체 보기') : ''),
  header('시즌 · 대회','우승 / 준우승') + (S.hist.win.filter(a => !u.history || u.history === a[4]).map(([y,n,id,r]) =>
    '<button class="rw" data-a="club:' + id + '"><span>' + y + '</span><span class="nm">' + esc(n) + '</span>' + crest(S.C[id]) + '<b class="nm ye">' + club(S,id) +
    '</b><span class="nm">' + (S.C[r] ? club(S,r) : '–') + '</span></button>').join('') || empty('아직 우승 기록이 없습니다.'))));

reg('club',{ g:'world', cr:(S,u) => S.C[u.id], t:(S,u) => club(S,u.id), s:() => '구단 정보', a:actions,
  v(S,u) {
    const c = S.C[u.id], m = c.mg, own = c === my(S), j = u.tab || 0, ps = squad(S,c.id).sort((a,b) => a.m - b.m);
    u.ids = ps.map(p => p.id);
    let body;
    if (!j) body = ps.slice(0,60).map(p => '<button class="rw" data-a="ps:' + p.id + '"><span class="spx-num">' + (p.no || '–') + '</span>' + face(p) +
      '<span class="nm">' + nameOf(p) + '</span>' + flag(p.nat) + '<span class="spx-num">' + age(p,S.day) + '세</span><b class="spx-num">' + POS[p.m][0] + '</b></button>').join('');
    if (j === 1) body = ordered(S,f => f.h === c.id || f.a === c.id).map(f => header(compName(S,f.c),dstr(f.d) + ' · ' + round(f)) + fixture(S,f)).join('');
    if (j === 2) body = c.tro.slice().reverse().map(([y,n]) => header(y,n)).join('');
    if (j === 3) body = '<div class="spx-hero">' + (own ? esc(S.me.n) : face(m) + esc(m.n.join(' '))) + '</div><div class="spx-scan">' +
      kv('국적',natName(own ? S.me.nat : m.nat)) + kv('나이',(own ? S.me.by + S.sn - 2026 : m.age) + '세') +
      kv('포메이션',own ? S.T.n : FORMS[m.fm].n) + (own ? kv('부임일',dfull(S.me.since)) : kv('전술 성향',STYLES[m.st][0])) + '</div>';
    return '<div class="spx spx-side pn sc"><div class="spx-hero">' + crest(c) + flag(c.nat) + '</div>' + (c.lg ? btn('wleague:' + c.lg,league(S,c.lg).ko) : '') +
      kv('창단',c.yr + '년') + kv('홈구장',esc(c.st)) + kv('수용 인원',c.cap.toLocaleString() + '명') + kv('훈련 시설',c.tf + ' / 20') + kv('유소년 시설',c.yf + ' / 20') +
      '</div>' + list(tabs(['선수단','일정','트로피','감독'],j,'wtab'),body || empty('등록된 기록이 없습니다.'));
  }
});
// 경기 당시 저장된 기록만 사용한다.
function matchRatings(S,f,u) {
  u.ids = f.rt[0].concat(f.rt[1]).map(r => r[0]);
  return '<div class="g2">' + f.rt.map((team,i) =>
    '<div>' + header(club(S,i ? f.a : f.h),'출전 구간 · 골 · 도움 · 평점') + team.map(([id,start,end,r,g,a]) => {
      const p = S.P[id], name = p ? nameOf(p) : '기록 없음';
      return '<button class="rw spx-rating" data-a="ps:' + id + '"' + (p ? '' : ' disabled') + '><span class="nm' +
        (id === f.mo ? ' ye' : '') + '">' + name + '</span><span class="mu">' + start + '–' + end + '분</span><span>' +
        g + '</span><span>' + a + '</span><b class="' + (r >= 70 ? 'gr' : r < 60 ? 'or' : '') + '">' + (r / 10).toFixed(1) + '</b></button>';
    }).join('') + '</div>').join('') + '</div>';
}
const metrics = {pos:'점유율',sh:'슈팅',ot:'유효 슛',xg:'기대 득점',bc:'결정적 기회',pa:'패스',pc:'패스 성공률',co:'코너킥',of:'오프사이드',fo:'반칙',y:'경고',r:'퇴장',sv:'선방',cr:'크로스',ta:'태클 및 차단'};
function matchStats(S,f) {
  const [home,away] = f.sx;
  const value = (s,k) => {
    if (k === 'pos') return s.pos + '%';
    if (k === 'pc') return s.pa ? Math.round(s.pc * 100 / s.pa) + '%' : '–';
    return k === 'xg' ? s.xg.toFixed(2) : s[k];
  };
  return header(club(S,f.h),club(S,f.a)) + Object.keys(metrics).filter(k => home[k] != null && away[k] != null).map(k =>
    '<div class="rw spx-stat"><b>' + value(home,k) + '</b><span>' + metrics[k] + '</span><b>' + value(away,k) + '</b></div>').join('');
}
reg('fx',{ g:'world', a:actions, t:() => '경기 보고서', s:(S,u) => compName(S,S.FX[u.id].c),
  v(S,u) {
    const f = S.FX[u.id], a = agg(S,f), goals = f.sc || [];
    const views = ['개요'];
    if (f.rt && f.rt.length === 2) views.push('평점');
    if (f.sx && f.sx.length === 2) views.push('통계');
    const tab = views[u.tab] ? u.tab : 0, nav = views.length > 1 ? tabs(views,tab,'wtab') : '';
    if (views[tab] === '평점') return list(nav,matchRatings(S,f,u));
    if (views[tab] === '통계') return list(nav,matchStats(S,f));
    delete u.ids;
    const team = id => '<button data-a="club:' + id + '">' + crest(S.C[id]) + ' ' + club(S,id) + '</button>';
    const player = id => S.P[id] ? btn('ps:' + id,nameOf(S.P[id])) : '–';
    const detail = goals.slice().sort((x,y) => x[2] - y[2]).map(([id,h,min,side,pen]) => '<div class="rw">' + crest(S.C[side ? f.a : f.h]) +
      '<b class="spx-num">' + min + '분</b>' + player(id) + (pen ? ' 페널티킥' : '') + (h != null && h >= 0 && S.P[h] ? ' 도움 ' + player(h) : '') + '</div>').join('');
    return list(nav,header(dfull(f.d),round(f)) + '<div class="spx-hero">' + team(f.h) + '<b>' + score(f) + '</b>' + team(f.a) + '</div>' +
      (f.g ? '<div class="spx-scan">' + (a ? kv('합산 점수',(f.g[0] + a[0]) + ' – ' + (f.g[1] + a[1])) : '') + (f.att ? kv('관중',f.att.toLocaleString() + '명') : '') +
        (f.mo != null ? kv('최우수 선수',player(f.mo)) : '') + '</div>' + header('득점 기록') + (detail || empty(f.g[0] + f.g[1] ? '저장된 득점자 정보가 없습니다.' : '득점 없음')) : ''));
  }
});
