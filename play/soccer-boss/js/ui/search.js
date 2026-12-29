import { G, ACT, top, go, reg, draw, close, btn, menu, dlg, esc, face, crest, flag, nameOf, empty, kv, tabs, att, marks, star, toast } from './core.js';
import { POS } from '../data/football.js';
import { my, level, natName } from '../sim/world.js';
import { age, apps, avgR, full, prof, stars } from '../sim/player.js';
import { SCOUTAT, staffOf, know, val, ask } from '../sim/market.js';
import { eur, dstr, dfull } from '../sim/money.js';
import { respond } from './deal.js';

const u = () => top().p;
const limit = 60;
const sortLabels = ['평가액','나이','주급','능력','평점','이름','계약 만료'];
const contract = ['전체','무소속','6개월 이내 만료','1년 이내 만료','이적 명단','임대 명단'];
const shell = (tools,body) => '<div class="spx col grow"><div class="ln2">' + tools + '</div><div class="pn sc">' + body + '</div></div>';
function pager(p,n) {
  p.offset = Math.min(p.offset || 0,Math.max(0,Math.ceil(n / limit) - 1));
  return '<span class="grow"></span><span>' + (n ? p.offset * limit + 1 + '–' + Math.min(n,(p.offset + 1) * limit) + ' / ' : '') + n + '명</span>' +
    btn('snext:-1','이전','',!p.offset) + btn('snext:1','다음','',(p.offset + 1) * limit >= n);
}
const reset = () => { u().offset = 0; close(); draw(0); };
function row(S,x) {
  const { p,y,k,v,ca } = x;
  const report = top().n === 'scouts';
  return '<button class="rw" data-a="' + (report ? 'sreport:' : 'ps:') + p.id + '">' + face(p) + flag(p.nat) + '<span class="nm"><b>' + nameOf(p) + '</b> ' + marks(S,p) +
    '<small>' + (report ? '관찰 ' + (S.scout.know[p.id] || 0) + '% · ' : '') + (p.c < 0 ? '무소속' : esc(S.C[p.c].n)) + (p.c >= 0 ? ' · ' + dfull(p.ex) : '') + '</small></span><span class="spx-num">' + POS[p.m][0] +
    '</span><span class="spx-num">' + y + '세</span><span class="spx-money">' + eur(v) + '</span><span class="spx-money">' + eur(p.w) +
    '</span><span style="width:10rem;text-align:center">' + (k >= 60 ? star(ca) : att(0,0)) + '</span><span class="spx-num">' + (apps(p.s) ? avgR(p.s).toFixed(2) : '–') + '</span></button>';
}
function players(S,list,f,tools) {
  const ref = my(S) ? level(S,S.me.club) : 100, data = [], order = u().order || 0;
  for (const p of list) {
    if (!p || f.q && !full(p).toLowerCase().includes(f.q.toLowerCase()) || f.pos >= 0 && prof(p,f.pos) < 10 || f.w && p.w > +f.w) continue;
    if (f.ex && ![true,p.c < 0,p.c >= 0 && p.ex - S.day <= 183,p.c >= 0 && p.ex - S.day <= 365,p.lst,p.ll][f.ex]) continue;
    const y = age(p,S.day);
    if (f.lo && y < +f.lo || f.hi && y > +f.hi) continue;
    const k = know(S,p), ca = k >= 60 ? stars(p.ca,ref) : 0;
    if (f.ca && ca < +f.ca) continue;
    const v = p.c < 0 ? 0 : val(S,p);
    if (f.fee && p.c >= 0 && Math.min(ask(S,p),p.rcl || Infinity) > +f.fee) continue;
    const key = [v,y,p.w,ca,avgR(p.s),order === 5 ? full(p) : '',p.c < 0 ? -1 : p.ex][order];
    data.push({p,y,k,ca,v,key});
  }
  data.sort((a,b) => (u().rev ? -1 : 1) * (order === 5 ? a.key.localeCompare(b.key,'ko') : b.key - a.key));
  const p = u();
  p.ids = data.map(x => x.p.id);
  const nav = pager(p,data.length);
  const rows = data.slice(p.offset * limit,(p.offset + 1) * limit);
  return shell(tools + btn('ssort',sortLabels[order] + ' ▾') + btn('srev',!!p.rev !== (order === 5) ? '오름차순' : '내림차순') + nav,
    '<div class="rw mu"><span class="nm">선수 · 소속 / 계약 만료</span>' + ['포지션','나이','평가액','주급','능력','평점'].map((t,i) =>
      '<span class="' + (i >= 2 && i <= 4 ? 'spx-money' : 'spx-num') + '">' + t + '</span>').join('') + '</div>' +
    (rows.map(x => row(S,x)).join('') || empty('표시할 선수가 없습니다.')));
}
const input = (k,t,v,type = 'number') => '<label class="col">' + t + '<input class="tx" type="' + type + '" min="0" data-i="sedit" name="' + k + '" placeholder="제한 없음" value="' + esc(v) + '"></label>';
const posName = v => v >= 0 ? POS[v][1] : '모든 포지션';
function filter() {
  const f = G.ui.filters;
  dlg('선수 검색 조건','<div class="spx g2">' + input('q','이름',f.q,'text') + '<div class="col">포지션' + btn('soptions:pos',posName(f.pos)) + '</div>' +
    input('lo','최소 나이',f.lo) + input('hi','최대 나이',f.hi) + input('fee','최대 예상 이적료 (€)',f.fee) + input('w','최대 주급 (€)',f.w) +
    '<div class="col">최소 능력' + btn('soptions:ca',f.ca ? star(f.ca) : '전체') + '</div><div class="col">계약 상태' + btn('soptions:ex',contract[f.ex || 0]) + '</div></div>',
    btn('sreset','초기화') + btn('sapply','적용','p'));
}
function options(k) {
  const a = k === 'pos' ? [-1,...POS.map((r,i) => i)].map(i => [i,posName(i)]) :
    k === 'ca' ? Array.from({length:11},(_,i) => [i / 2,i ? star(i / 2) : '전체']) :
    k === 'nat' ? SCOUTAT : contract.map((t,i) => [i,t]);
  menu('조건 선택',a.map(([v,t]) => ['schoose:' + k + ':' + v,t]));
}
const sortActions = {
  snext(v) { u().offset += +v; draw(0); },
  ssort() { menu('정렬 기준',sortLabels.map((t,i) => ['sorder:' + i,t])); },
  sorder(v) { u().order = +v; u().rev = [1,6].includes(+v); reset(); },
  srev() { u().rev = !u().rev; reset(); },
  sfilter() { G.ui.filters = {...u().filters}; G.ui.assigning = false; filter(); },
  sedit(v,el) { G.ui.filters[el.name] = el.type === 'number' && v && +v < 0 ? '0' : v.trim(); },
  soptions:options,
  schoose(v) {
    const [k,x] = v.split(':');
    if (G.ui.assigning) { G.ui.assignment[k] = k === 'nat' ? x : +x; assignPanel(); }
    else { G.ui.filters[k] = +x; filter(); }
  },
  sreset() { G.ui.filters = {}; filter(); },
  sapply() {
    const f = G.ui.filters;
    if (f.lo && f.hi && +f.lo > +f.hi) return toast('나이 범위를 확인하세요.');
    u().filters = f; reset();
  }
};
const search = (n,t,view,a) => reg(n,{ g:'search',t:() => '선수 영입',s:() => t,v:view,a });
search('search','선수 찾기',(S,p) => players(S,S.P,p.filters || {},btn('sfilter','검색 조건',p.filters && Object.keys(p.filters).length ? 'p' : 'on')),sortActions);
search('shortlist','관심 목록',(S,p) => players(S,S.short.map(id => S.P[id]),p.filters || {},btn('sfilter','검색 조건','on') + btn('go:search','선수 찾기')),sortActions);

// 한 스카우트에게는 한 가지 임무만 남긴다.
const staff = S => my(S) ? staffOf(S,S.me.club,2) : [];
const mission = (S,id) => S.scout.as.find(a => a.s === id);
const region = a => (SCOUTAT.find(r => r[0] === a.nat) || SCOUTAT[0])[1];
const target = (S,a) => !a ? '배치 가능' : a.p != null ? S.P[a.p] ? nameOf(S.P[a.p]) : '관찰 종료' :
  region(a) + ' · ' + posName(a.pos) + (a.yg ? ' · 21세 이하' : '');
ACT.observe = id => {
  const S = G.S, l = staff(S);
  if (!l.length) return menu('스카우트가 없습니다.',my(S) ? [['go:staff','스태프 영입']] : [['close','닫기']]);
  if (S.scout.as.some(a => a.p === id)) return toast('이미 관찰 중입니다.');
  if (S.scout.know[id] >= 100) return toast('관찰을 마친 선수입니다.');
  G.ui.subject = id;
  menu('개인 관찰 담당자',l.map(s => ['sobserve:' + s.id,esc(s.n.join(' ')) + ' · ' + target(S,mission(S,s.id))]));
};
ACT.sobserve = v => {
  const s = +v, p = G.ui.subject;
  G.ui.assignment = {s,p};
  if (mission(G.S,s)) return dlg('임무 변경','기존 임무를 끝내고 ' + nameOf(G.S.P[p]) + ' 선수 관찰을 시작할까요?',btn('close','취소') + btn('sassign','변경','p'));
  ACT.sassign();
};
ACT.sassign = () => {
  const a = G.ui.assignment, S = G.S;
  S.scout.as = S.scout.as.filter(b => b.s !== a.s).concat(a);
  G.ui.assigning = false; close(); draw(); toast('스카우트를 배치했습니다.');
};
function assignPanel() {
  const a = G.ui.assignment;
  dlg('스카우트 배치','<div class="spx col">' + btn('soptions:nat',region(a)) + btn('soptions:pos',posName(a.pos)) +
    btn('syoung',a.yg ? '21세 이하' : '모든 연령') + kv('주간 비용',eur(400 + my(G.S).rep * 30)) + '</div>',btn('close','취소') + btn('sassign','배치 확정','p'));
}
search('scouts','스카우트',(S,p) => {
  const tools = tabs(['배치','관찰 보고서'],p.tab || 0,'stab');
  if (p.tab) return players(S,Object.keys(S.scout.know).map(i => S.P[i]),{},tools);
  return shell(tools,staff(S).map(s => {
    const a = mission(S,s.id);
    return '<div class="rw">' + face(s) + '<span class="nm">' + esc(s.n.join(' ')) + '<small>능력 판단 ' + s.a[0] + ' · 잠재력 판단 ' + s.a[1] + '</small></span>' +
      '<span class="nm">' + target(S,a) + (a && a.p != null && S.P[a.p] ? ' · ' + (S.scout.know[a.p] || 0) + '%' : '') + '</span>' +
      (a ? btn('sstop:' + s.id,'중지') : '') + btn('sregion:' + s.id,a ? '변경' : '배치','on') + '</div>';
  }).join('') || empty('배치할 스카우트가 없습니다.') + (my(S) ? btn('go:staff','스태프 영입') : ''));
},{ ...sortActions, sreport(v) { go('player',{id:+v,pg:7}); }, stab(v) { u().tab = +v; reset(); }, sregion(v) { G.ui.assignment = {s:+v,nat:'',pos:-1,yg:0}; G.ui.assigning = true; assignPanel(); },
  syoung() { const a = G.ui.assignment; a.yg = 1 - a.yg; assignPanel(); },
  sstop(v) { G.S.scout.as = G.S.scout.as.filter(a => a.s !== +v); draw(); }
});

const bidStatus = { ask:'받은 제안',wait:'답변 대기',counter:'수정 제안',talk:'개인 협상' };
const bidMail = (S,b) => S.mail.find(m => m.bid === b.id && !m.dn);
search('bids','진행 중인 거래',(S,p) => {
  const bs = S.bids.filter(b => bidStatus[b.st] && S.P[b.p] && (b.fr === S.me.club || b.to === S.me.club)).reverse();
  p.ids = [...new Set(bs.map(b => b.p))];
  const nav = bs.length > limit ? pager(p,bs.length).replace('명','건') : '';
  if (!nav) p.offset = 0;
  return shell('<b>협상 ' + bs.length + '건</b><span class="grow"></span>' + btn('go:shortlist','관심 목록') + nav,
    bs.slice(p.offset * limit,(p.offset + 1) * limit).map(b => {
      const m = bidMail(S,b), q = S.P[b.p], c = S.C[b.fr === S.me.club ? b.to : b.fr];
      return '<div class="rw">' + face(q) + '<button class="nm spx-link" data-a="ps:' + b.p + '">' + nameOf(q) + '<small>' + dstr(b.d) + ' · ' + (c ? esc(c.n) : '무소속') +
        '</small></button><span>' + bidStatus[b.st] + '</span><b class="spx-money">' + (b.ln ? '임대' : eur(b.cf && b.st === 'counter' ? b.cf : b.fee)) + '</b>' +
        (m ? m.act.map(([k,t]) => btn('sreply:' + k,esc(t))).join('') : (b.st === 'talk' ? btn('sreply:sign:' + b.id,'계약 협상') : '') + btn('sreply:drop:' + b.id,'철회')) + '</div>';
    }).join('') || empty('진행 중인 거래가 없습니다.'));
},{ snext:sortActions.snext, sreply(key) {
  const S = G.S, b = S.bids.find(b => b.id === +key.split(':')[1]), m = bidMail(S,b);
  if (m) return respond(m,key);
  if (b.st === 'talk' && key.startsWith('sign:')) return ACT.open_sign({b:b.id});
  if (key.startsWith('drop:')) { b.st = 'dead'; draw(); }
} });

search('clubs','구단 찾기',(S,p) => {
  const l = S.L.find(x => x.id === p.lg);
  const cs = S.C.filter(c => (!l || c.lg === l.id) && (!p.q || c.n.toLowerCase().includes(p.q.toLowerCase()))).sort((a,b) => b.rep - a.rep);
  const nav = pager(p,cs.length).replace('명','개');
  return shell(btn('sleague',l ? l.ko : '모든 리그') + btn('sclub',esc(p.q ? p.q.slice(0,15) : '구단 이름')) + nav,cs.slice(p.offset * limit,(p.offset + 1) * limit).map(c =>
    '<button class="rw" data-a="club:' + c.id + '">' + crest(c) + '<b class="nm">' + esc(c.n) + '</b>' + flag(c.nat) + '<span class="nm">' + natName(c.nat) +
    '</span><span class="nm">' + esc(c.st) + '</span><span>' + c.pl.length + '명</span></button>').join('') || empty('검색 결과가 없습니다.'));
},{ snext:sortActions.snext, sleague() { menu('리그 선택',[['slg:','모든 리그']].concat(G.S.L.map(l => ['slg:' + l.id,l.ko]))); },
  slg(v) { u().lg = v; reset(); },
  sclub() { G.ui.filters = {q:u().q}; dlg('구단 찾기',input('q','구단 이름',u().q,'text'),btn('sclubgo','검색','p')); },
  sedit:sortActions.sedit, sclubgo() { u().q = G.ui.filters.q; reset(); } });
