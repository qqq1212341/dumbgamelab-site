import { G, ACT, reg, top, draw, close, menu, dlg, btn, esc, face, flag, crest, nameOf, star, att, kv, empty, bar, heat, ic } from './core.js';
import { POS, LINE, ATTR, GKATTR, STATUS, PERSON, MORALE, rolesAt, roleOf } from '../data/football.js';
import { my, level, canPlay, natName, squad, LINEKO, league } from '../sim/world.js';
import { age, full, dateOf, bestRole, stars, avgR, apps } from '../sim/player.js';
import { eur, dfull, dstr } from '../sim/money.js';
import { know, val, intWord, interest } from '../sim/market.js';
import { coachView } from '../sim/people.js';
import './deal.js';

const pages = ['선수 프로필','개인','포지션','계약','출전 자격','기록','업적','코치 리포트','훈련','성장','폼','관계'];
const mine = (S,p) => p.c >= 0 && p.c === S.me.club;
const attr = (p,i) => !p.m && i < 7 ? GKATTR[i] : ATTR[i];
const clubName = (S,c) => S.C[c] ? esc(S.C[c].n) : '무소속';
const rating = s => apps(s) ? avgR(s).toFixed(2) : '–';
const cur = () => G.S.P[top().p.id];
const page = () => top().p.pg || 0;
const show = i => { close(); top().p.pg = (i + pages.length) % pages.length; draw(0); };
const role = (p,k) => k && rolesAt(p.m).some(r => r.id === k) ? roleOf(k) : bestRole(p);

const date = d => dateOf(d).toISOString().slice(0,10);
const longPos = i => POS[i][1].replace(/^(오른쪽|왼쪽) (.+)$/,'$2($1)');
const footColor = n => n >= 18 ? '#57e599' : n >= 13 ? '#c4e369' : n >= 9 ? '#ffd166' : '#fb955a';

export const person = (S,p) => {
  const ref = my(S) ? level(S,S.me.club) : 100;
  const ability = know(S,p) >= 60 ? star(stars(p.ca,ref)) : '<small>평가 전</small>';
  return '<div class="spx-card' + (p.st === 0 && p.c >= 0 ? ' gold' : '') + '">' +
    face(p) + '<b>' + (p.no || '–') + '</b>' + flag(p.nat) + crest(S.C[p.c]) +
    '<strong>' + nameOf(p) + '</strong><div>' + LINEKO[LINE(p.m)] + '</div>' + ability + '</div>';
};

function pitch(p) {
  return '<div class="spx-pitch">' + POS.map((pos,i) => {
    const [,name,x,y] = pos, v = p.pos[i] || 0, color = v >= 19 ? 0 : v >= 15 ? 1 : v >= 12 ? 2 : v >= 8 ? 3 : 4;
    return '<i aria-label="' + name + '" class="spot' + color + '" style="left:' + (50 + (y - .5) * (94 - x * 22)) +
      '%;top:' + (91 - x * 84) + '%"></i>';
  }).join('') + '</div>';
}
function overview(S,p) {
  const c = S.C[p.c], l = c && league(S,c.lg);
  const cell = (v,label) => '<div><b>' + v + '</b><small>' + label + '</small></div>';
  const shoe = i => '<span style="color:' + footColor(p.ft[i]) + '">' + ic('shoe') + '</span>';
  const foot = Math.min(...p.ft) >= 16 ? '양발' : p.ft[0] > p.ft[1] ? '왼발' : '오른발';
  return '<div class="spx-over"><div class="spx-id">' + person(S,p) + '</div>' +
    '<div class="pn spx-facts">' + cell(age(p,S.day) + '세',date(p.b)) + cell(eur(val(S,p)),'가치') + cell(eur(p.w),'주급') +
    '<div class="spx-int"><b>' + flag(p.nat) + ' ' + natName(p.nat) + '</b><small>' + p.caps + '경기 ' + p.ig + '골</small></div>' +
    cell(c ? date(p.ex) : '–','계약 만료') +
    (c ? '<button data-a="club:' + p.c + '"><b class="nm">' + clubName(S,p.c) + '</b><small>' + (l ? l.ko : natName(c.nat)) + '</small></button>' : cell('무소속','자유 계약')) +
    cell('<span class="ye">' + ic('star') + '</span> ' + (c ? STATUS[p.st] : '–'),'팀 내 지위') + '</div>' +
    '<button class="spx-map" data-a="ppg:2">' + pitch(p) + '<div class="spx-feet">' + shoe(0) + foot + shoe(1) + '</div></button></div>';
}
function profile(S,p,u,k) {
  const r = role(p,u.role);
  const row = (t,v,cls = '') => '<div class="' + cls + '">' + t + v + '</div>';
  const block = (a,b) => p.a.slice(a,b).map((v,j) => row(attr(p,a+j),att(v,k),r.key.includes(a+j) ? 'key' : '')).join('');
  const recent = p.fo.slice(-5).map(v => '<b class="' + (v >= 7 ? 'gr' : v < 6 ? 'or' : '') + '">' + v.toFixed(1) + '</b>').join(' ');
  return overview(S,p) + '<div class="spx-role"><button data-a="prole"><b>' + r.ko + ' ▾</b></button>' +
    '<span>' + longPos(p.m) + '</span></div><div class="spx-attrs"><section>' + block(0,7) + '</section><section>' +
    block(7,14) + '</section><section>' + block(14,17) + row('컨디션','<b style="color:' + heat(p.cond) + '">' + Math.round(p.cond) + '%</b>') +
    row('사기','<b>' + MORALE[p.mor] + '</b>') + row('폼','<span>' + (recent || '–') + '</span>') +
    row('평균 평점','<b>' + rating(p.s) + '</b>') + '</section></div>';
}
const line = (a,b) => '<div class="rw"><span class="nm">' + a + '</span><b>' + b + '</b></div>';
function detail(S,p,u) {
  const k = know(S,p), own = mine(S,p), s = p.s, tf = p.tf || {}, c = my(S), ref = c ? level(S,c.id) : 100;
  const who = id => S.P[id] ? btn('ps:' + id,nameOf(S.P[id])) : '–';
  switch (u.pg || 0) {
    case 0: return profile(S,p,u,k);
    case 1: return line('이름',esc(full(p))) + line('생년월일',dfull(p.b)) + line('국적',flag(p.nat) + ' ' + natName(p.nat)) +
      line('키',p.ht + ' cm') + line('성격',k >= 60 ? PERSON[p.pe] : '?') + line('왼발 / 오른발',att(p.ft[0],k) + ' ' + att(p.ft[1],k)) +
      line('국가대표',p.caps + '경기 · ' + p.ig + '골');
    case 2: return '<div class="g2"><div>' + pitch(p) + Object.keys(p.pos).map(i => line(POS[i][1],att(p.pos[i],k))).join('') +
      '</div><div>' + rolesAt(p.m).map(r => '<button class="rw" data-a="psetrole:' + r.id + '"><span><b class="ye">' + r.ko +
      '</b><small>' + r.desc + '</small></span></button>').join('') + '</div></div>';
    case 3: return line('계약 구단',clubName(S,p.ln ? p.ln.fr : p.c)) + (p.c < 0 ? '' : line('주급',eur(p.w)) + line('계약 만료',dfull(p.ex)) +
      line('지위',STATUS[p.st]) + line('바이아웃',p.rcl ? eur(p.rcl) : '없음') + line('이적 상태',p.lst ? '이적 명단' : p.ll ? '임대 명단' : '미등록')) +
      (p.ln ? line('임대 종료',dfull(p.ln.ut)) : '') + (p.pre ? line('이적 예정',clubName(S,p.pre.to) + ' · ' + dfull(p.pre.d)) : '') +
      (!own && c ? line('영입 관심도',intWord(interest(S,p,c))) : '');
    case 4: return line('출전 자격',p.c < 0 ? '무소속' : canPlay(S,p,p.c) ? '출전 가능' : '출전 불가') +
      line('부상',p.inj ? p.inj.n + ' · ' + dfull(p.inj.d) + ' 복귀 예정' : '없음') + line('출전 정지',(p.sus || 0) + '경기') +
      line('경고 / 퇴장',s.y + ' / ' + s.r) + (p.ij || []).slice().reverse().map(([d,n,l]) => line(dfull(d), n + ' · ' + l + '일')).join('');
    case 5: return [[S.sn,p.c,apps(s),s.g,s.as,rating(s)]].concat(p.h.slice().reverse()).map(([y,id,a,g,h,v]) =>
      line(y + ' · ' + clubName(S,id),a + '경기 · ' + g + '골 · ' + h + '도움 · ' + v)).join('') +
      '<div class="bh">이적 기록</div>' + (p.tr.slice().reverse().map(([d,f,t,x,l]) => line(dfull(d) + ' · ' + clubName(S,f) + ' → ' + clubName(S,t),l ? '임대' : eur(x))).join('') || empty('이적 기록 없음'));
    case 6: return line('이번 시즌 최우수 선수',s.mo + '회') + line('무실점',s.cs + '경기') + line('국가대표 득점',p.ig + '골') +
      line('시즌 최다 득점',Math.max(s.g,...p.h.map(h => h[3])) + '골') + line('시즌 최다 도움',Math.max(s.as,...p.h.map(h => h[4])) + '도움');
    case 7: {
      if (k < 60) return empty('관찰이 더 필요합니다. 현재 파악도 ' + k + '%');
      const v = coachView(S,p);
      return line('현재 능력',star(stars(p.ca,ref))) + line('잠재력',star(stars(p.pa,ref))) + line('종합 평가',v.sum) +
        v.pro.map(x => line('<b class="gr">강점</b>',x)).join('') + v.con.map(x => line('<b class="or">약점</b>',x)).join('');
    }
    case 8: return !own ? empty('소속 구단에서만 훈련을 관리할 수 있습니다.') :
      [['role','역할',tf.role ? roleOf(tf.role).ko : '기본'],['at','중점 능력',tf.at >= 0 ? attr(p,tf.at) : '균형'],['it','강도',['낮음','보통','높음'][tf.it] || '기본'],['mn','멘토',p.mn != null && S.P[p.mn] && S.P[p.mn].c === p.c ? nameOf(S.P[p.mn]) : '없음']].map(([a,t,v]) => line(t,btn('ptr:' + a,v))).join('');
    case 9: {
      const recent = own ? p.gr || [] : [], change = own ? p.up || [] : [];
      const trend = recent.length > 1 ? line('관찰 시작 / 현재',star(stars(recent[0],ref)) + ' → ' + star(stars(recent[recent.length - 1],ref))) : '';
      return trend + (change.slice().reverse().map(([i,v,d]) => line(dstr(d) + ' · ' + attr(p,i),v > 0 ? '<span class="gr">+1</span>' : '<span class="re">−1</span>')).join('') || empty('아직 관찰된 능력 변화가 없습니다.'));
    }
    case 10: return line('평균 평점',rating(s)) + line('선발 / 교체',s.ap + ' / ' + s.sb) + line('출전 시간',s.min + '분') +
      p.fo.slice().reverse().map((v,i) => '<div class="rw">' + (i ? i + '경기 전' : '최근 경기') + bar(v * 10,heat(v * 10)) + v.toFixed(1) + '</div>').join('');
    case 11: return line('사기',MORALE[p.mor]) + line('불만',esc(p.un || '없음')) + line('출전 약속',p.pm ? dfull(p.pm) + '까지' : '없음') +
      line('멘토',p.mn != null && S.P[p.mn] && S.P[p.mn].c === p.c ? who(p.mn) : '없음') +
      (p.c >= 0 ? squad(S,p.c).filter(q => q.mn === p.id).map(q => line('멘티',who(q.id))).join('') : '') + (own ? btn('ptalk','대화하기','p') : '');
  }
}
function compare(id) {
  const S = G.S, p = cur(), q = S.P[id];
  dlg('능력 비교', '<div class="spx">' + line(nameOf(p),nameOf(q)) + p.a.map((v,i) => line(att(v,know(S,p)) + ' ' + attr(p,i),attr(q,i) + ' ' + att(q.a[i],know(S,q)))).join('') + '</div>');
}
function train(k) {
  const p = cur(), list = k === 'mn' ? squad(G.S,p.c).filter(q => q !== p).map(q => [q.id,nameOf(q)]) :
    k === 'role' ? rolesAt(p.m).map(r => [r.id,r.ko]) : k === 'at' ? p.a.map((v,i) => [i,attr(p,i)]) : ['낮음','보통','높음'].map((t,i) => [i,t]);
  menu('개인 훈련',[['ptrset:' + k,'초기화']].concat(list.map(([v,t]) => ['ptrset:' + k + ':' + v,t])));
}
function switchPlayer(d) {
  const S = G.S, u = top().p, p = cur(), prev = G.stack[G.stack.length - 2];
  let ids = u.ids || u.list || prev && prev.p.ids;
  if (!Array.isArray(ids) || !ids.includes(p.id)) {
    ids = p.c < 0 ? S.free : S.C[p.c].pl;
    if (prev && ['squad','reserves'].includes(prev.n)) ids = ids.filter(id => S.P[id] && !!S.P[id].rs === !!p.rs);
  }
  ids = ids.filter(i => S.P[i]);
  if (ids.length) { u.id = ids[(ids.indexOf(p.id) + d + ids.length) % ids.length]; delete u.role; draw(0); }
}
const refresh = () => { close(); draw(); };
reg('player', {
  g:(S,u) => mine(S,S.P[u.id]) ? 'club' : 'search', cr:(S,u) => S.C[S.P[u.id].c], t:(S,u) => {
    const p = S.P[u.id]; return (p.no ? p.no + '. ' : '') + esc(full(p));
  }, s:() => pages[page()],
  ud:true, dots:() => [pages.length,page()], turn:d => show(page() + d),
  v(S,u) {
    const p = S.P[u.id];
    const prev = G.stack[G.stack.length - 2];
    if (!u.ids && prev && ['squad','reserves','training','medical','dynamics'].includes(prev.n)) {
      const ids = [...document.querySelectorAll('#ui .bd [data-a^="ps:"]')].map(el => +el.dataset.a.slice(3));
      if (ids.includes(p.id)) u.ids = [...new Set(ids)];
    }
    if (!page()) return '<div class="spx grow spx-detail spx-profile">' + detail(S,p,u) + '</div>';
    return '<div class="spx-id">' + person(S,p) + '</div><div class="spx grow pn sc spx-detail"><div class="bh">' +
      pages[page()] + '</div>' + detail(S,p,u) + '</div>';
  },
  f(S,u) {
    const p = S.P[u.id];
    return mine(S,p) ? [['pstatus','이적 상태','',!!p.ln],['prenew','계약 제안','',!!(p.ln || p.pre)],['pres',p.rs ? '1군으로' : '2군으로'],['pactions','동작','ac']] :
      [['poffer',p.c < 0 ? '계약 제안' : '이적 제안','ac',!my(S) || !!(p.ln || p.pre)],['pscout','스카우트','',!my(S)],['pshort',S.short.includes(p.id) ? '관심 해제' : '관심 목록'],['pcomp','비교','',!my(S)]];
  },
  after() {
    const el = document.querySelector('.spx-id');
    el.closest('.main').classList.add('spx-player');
    const detail = document.querySelector('.spx-detail');
    let start;
    el.onpointerdown = e => { start = G.pt(e); };
    el.onpointerup = e => {
      if (!start) return;
      const end = G.pt(e), dy = end.y - start.y;
      if (Math.abs(dy) > G.H * .14 && Math.abs(dy) > Math.abs(end.x - start.x) * 2) {
        G.drag = 1; setTimeout(() => { G.drag = 0; },80); switchPlayer(dy < 0 ? 1 : -1);
      }
    };
    if (!page() || detail.scrollHeight <= detail.clientHeight + 1) {
      if (detail.contains(el)) el.onpointerdown = el.onpointerup = null;
      detail.style.touchAction = 'none';
      detail.onpointerdown = el.onpointerdown;
      detail.onpointerup = el.onpointerup;
    }
  },
  a:{
    pages() { menu('선수 정보',pages.map((t,i) => ['ppg:' + i,t,i === page() ? 'on' : ''])); },
    ud:v => switchPlayer(+v), ppg:v => show(+v),
    prole() { menu('핵심 능력 보기',rolesAt(cur().m).map(r => ['psetrole:' + r.id,r.ko])); },
    psetrole(v) { top().p.role = v; show(0); },
    ptr:train, ptrset(v) {
      const p = cur(), [k,x] = v.split(':'), obj = k === 'mn' ? p : p.tf || (p.tf = {});
      if (x == null) delete obj[k]; else obj[k] = k === 'role' ? x : +x;
      refresh();
    },
    ptalk:() => ACT.open_talk({p:cur().id}), prenew:() => ACT.open_renew({p:cur().id}), poffer:() => ACT.open_offer({p:cur().id}),
    pstatus() { menu('이적 상태',[['pflag:lst',cur().lst ? '이적 명단에서 제외' : '이적 명단에 등록'],['pflag:ll',cur().ll ? '임대 명단에서 제외' : '임대 명단에 등록']]); },
    pflag(k) { cur()[k] = cur()[k] ? 0 : 1; refresh(); },
    pres() {
      const p = cur(); p.rs = p.rs ? 0 : 1;
      if (p.rs) for (const t of new Set([G.S.T].concat(G.S.TS || []))) {
        t.xi = t.xi.map(i => i === p.id ? -1 : i); t.be = t.be.filter(i => i !== p.id); t.cap = t.cap.filter(i => i !== p.id);
        for (const k of Object.keys(t.sp)) t.sp[k] = t.sp[k].filter(i => i !== p.id);
      }
      refresh();
    },
    pactions() { menu('선수 관리',[['ptalk','대화하기'],['ppg:8','개인 훈련'],['ppg:7','코치 리포트'],['pcomp','비교'],['go:bids','진행 중인 거래']]); },
    pshort() { const S = G.S, id = cur().id; if (S.short.includes(id)) S.short = S.short.filter(i => i !== id); else S.short.push(id); draw(); },
    pscout() { ACT.observe(cur().id); },
    pcomp() { menu('비교할 선수',squad(G.S,G.S.me.club).filter(p => p !== cur()).map(p => ['pvs:' + p.id,nameOf(p) + ' · ' + POS[p.m][0]])); },
    pvs:compare
  }
});
