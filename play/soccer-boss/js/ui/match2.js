// 경기 당일 명단, 분석과 실시간 기록
import { esc, nameOf, crest, face, form, kv, empty, btn, ic } from './core.js';
import { FORMS, TAC, POS, ATTR, MORALE } from '../data/football.js';
import { lineup } from '../sim/world.js';
import { rateAt, last } from '../sim/player.js';
import { dstr } from '../sim/money.js';
import { compName } from '../sim/day.js';
import { liveTable, comp, agg } from '../sim/comps.js';
import { strength } from '../sim/quick.js';

export const styles = TAC.shape[0][2];
export const pages = ['경기장','개요','평점','통계','구역','라이브 순위','다른 경기'];
export const pct = (x,y) => y ? Math.round(100*x/y) : 0;
export const possession = M => {
  const a=M.T[0].st.pos, b=M.T[1].st.pos;
  return a+b ? pct(a,a+b) : 50;
};
const row = h => '<div class="rw">'+h+'</div>';
const col = (t,h) => '<section class="pn"><div class="bh">'+t+'</div>'+h+'</section>';
const value = v => '<span class="n w">'+v+'</span>';
const line = (p,pos) => '<div class="rw">'+(p ? face(p) : '')+'<span class="nm"><b>'+(p ? esc(last(p)) : '<span class="re">빈자리</span>')+'</b><small>'+POS[pos][0]+(p && p.cond<85 ? ' · 체력 '+Math.round(p.cond) : '')+'</small></span></div>';
export function pre(S,D) {
  const f=D.f, teams=D.clubs, match=agg(S,f);
  const list=teams.map((c,s)=>{
    const own=s===D.me, fm=own ? S.T.n : FORMS[c.mg.fm].n;
    const xi=own ? lineup(S,S.T).xi.map((p,i)=>line(p,S.T.sl[i][0])) : D.sides[s].xi.map(q=>line(q.p,q.slot[0]));
    return col(crest(c)+esc(c.n)+'<span class="r">'+esc(fm)+'</span>',xi.join(''));
  });
  const badge=c=>'<button data-a="x">'+crest(c,'bigc')+'<b>'+esc(c.n)+'</b>'+form(c.fo)+'</button>';
  return '<section class="pn nxt"><div class="gnd"><span>'+esc(compName(S,f.c))+'</span><span>'+dstr(f.d)+'</span></div><div class="duel">'+badge(teams[0])+'<i>대</i>'+badge(teams[1])+'</div><div class="ph">'+
    (match ? kv('1차전',match.join(' – ')) : '')+kv('경기장',f.n ? '중립 구장' : esc(teams[0].st))+kv('주심',nameOf(D.ref))+kv('날씨',D.sky)+
    btn('ma',ic('search')+'상대 분석')+'</div></section><div class="g2 md-xi">'+list.join('')+'</div>';
}
export function report(S,D) {
  const opp=D.sides[1-D.me], xi=opp.xi.slice().sort((a,b)=>rateAt(b.p,b.slot[0])-rateAt(a.p,a.slot[0]));
  const delta=strength(opp)-strength(D.sides[D.me]);
  const field=xi.filter(q=>q.slot[0]);
  const avg=[0,1,2,3,4,5,14,16].map(i=>[i,field.reduce((v,q)=>v+q.p.a[i],0)/field.length]).sort((a,b)=>b[1]-a[1]);
  return '<div>'+kv('예상 전력',delta>6?'상대 우세':delta< -6?'우리 우세':'대등')+
    kv('경기 성향',styles[opp.tac.men])+kv('압박',TAC.def[1][2][opp.tac.clo])+kv('수비 라인',TAC.def[0][2][opp.tac.lin])+
    kv('강점',ATTR[avg[0][0]])+kv('약점',ATTR[avg[avg.length-1][0]])+'<div class="bh" style="margin-top:1.4rem">경계할 선수</div>'+
    xi.slice(0,3).map(q=>row(face(q.p)+'<b class="nm">'+nameOf(q.p)+'</b>'+POS[q.slot[0]][1])).join('')+'</div>';
}
export function describe(e) {
  const n=e.n || '';
  const label={
    shot:e.pen?'페널티킥 슛':e.head?'헤더':e.fk?'직접 프리킥':'슛',
    goal:'골! '+(e.as?'도움 '+e.as:''), save:'선방!', block:e.sh+'의 슛을 막아냅니다', post:'골대 강타!',
    wide:e.over?'크로스바 위로 벗어납니다':'골문을 빗나갑니다', corner:'코너킥', foul:'반칙', red:e.y2?'경고 누적 퇴장':'퇴장',
    yellow:'경고', pen:'페널티킥 획득', injury:'부상', cross:'크로스', claim:'공을 잡아냅니다', offside:'오프사이드',
    sub:'투입 · '+e.out+' 교체 아웃', added:'추가 시간 '+n+'분', ht:'전반 종료', ft90:'연장 돌입', pens:'승부차기 '+(e.s || []).join(' – '), ft:'경기 종료'
  };
  return (e.type!=='added' && n ? n+'  ' : '')+(label[e.type] || '');
}
function overview(D) {
  const M=D.M, totals=M.agg && M.agg.map((g,i)=>g+M.T[i].g);
  const events=M.ev.filter(e=>!['claim','cross','shot','foul','wide','block','save','offside','corner'].includes(e.type));
  return col('경기 기록',events.slice().reverse().map(e=>row(value(e.m+'′')+(e.tm>=0?crest(D.clubs[e.tm]):'')+
    '<span class="nm '+(e.type==='goal'?'ye':e.type==='red'?'re':'')+'">'+esc(describe(e))+'</span>'+(e.sc?e.sc.join(' – '):''))).join('') || empty('주요 기록 없음'))+
    col(M.pens?'승부차기':'경기 요약',(totals ? row('합계 '+totals.join(' – ')) : '')+(M.pens ?
      M.pens.log.map(([s,n,ok])=>row(crest(D.clubs[s])+'<span class="nm">'+esc(n)+'</span>'+(ok?'성공':'실패'))).join('') :
      M.T.map((t,s)=>row(crest(D.clubs[s])+esc(t.name)+' · '+styles[t.tac.men])+
      t.u.concat(t.out).slice().sort((a,b)=>b.rt-a.rt).slice(0,3).map(q=>row(face(q.p)+'<span class="nm">'+nameOf(q.p)+'</span>'+value(q.st.g+'골')+value(q.rt.toFixed(1)))).join('')).join('')));
}
function ratings(D) {
  const head='<div class="th">'+value('위치')+'<span class="nm">선수</span>'+['체력','골','도움','평점'].map(value).join('')+'</div>';
  return D.M.T.map((t,s)=>col(crest(D.clubs[s])+esc(t.name),head+
    t.u.concat(t.out).map(q=>{
      const note=(q.from?' ↑'+q.from+'′':'')+(t.out.includes(q)?' ↓'+q.to+'′':'');
      const flags=(q.red?'<b class="re"> 퇴장</b>':q.y1?'<b class="ye"> 경고</b>':'')+(q.hurt?' 부상':'');
      return '<div class="rw md-rate">'+value(POS[q.slot[0]][0])+'<span class="nm">'+nameOf(q.p)+
        (t.captain===q.p.id?' · 주장':'')+'<small>'+MORALE[q.p.mor]+note+'</small></span>'+flags+
        value(Math.round(q.cond)+'%')+value(q.st.g)+value(q.st.as)+value('<b class="'+(q.rt>=7?'gr':q.rt<6?'re':'')+'">'+q.rt.toFixed(1)+'</b>')+'</div>';
    }).join(''))).join('');
}
function compare(D,title,rows) {
  return col(crest(D.clubs[0])+esc(D.clubs[0].n)+'<b class="grow c">'+title+'</b>'+esc(D.clubs[1].n)+crest(D.clubs[1]),
    rows.map(([name,a,b,suffix=''])=>{
      const part=pct(a,a+b);
      return '<div class="md-stat">'+value(a+suffix)+'<div class="md-track"><div style="width:'+part+'%;background:'+D.colors[0]+'"></div></div><b>'+name+'</b><div class="md-track"><div style="width:'+(a+b ? 100-part : 0)+'%;background:'+D.colors[1]+'"></div></div>'+value(b+suffix)+'</div>';
    }).join(''));
}
function stats(D) {
  const st=D.M.T.map(t=>t.st), p=possession(D.M);
  const rows=[['점유율',p,100-p,'%']];
  for (const [k,label] of Object.entries({sh:'슈팅',ot:'유효 슛',xg:'기대 득점',bc:'결정적 기회',pa:'패스',pc:'패스 성공률',co:'코너킥',of:'오프사이드',fo:'반칙',y:'경고',r:'퇴장',sv:'선방',cr:'크로스',ta:'태클 및 차단'}))
    rows.push([label,...st.map(s=>k==='pc'?pct(s.pc,s.pa):k==='xg'?+s.xg.toFixed(2):s[k]),k==='pc'?'%':'']);
  return compare(D,'경기 통계',rows);
}
function zones(D) {
  return ['zone','third'].map((k,j)=>{
    const data=D.M.T.map(t=>t.st[k]);
    return compare(D,j?'공격 방향':'공 소유 구역',(j?['왼쪽','중앙','오른쪽']:['수비 지역','중원','공격 지역']).map((name,i)=>
      [name,...data.map(v=>pct(v[i],v[0]+v[1]+v[2])),'%']));
  }).join('');
}
function around(S,D,table) {
  const M=D.M, id=D.f.c, K=comp(S,id), live=[];
  const fixtures=D.others.map(([f,res])=>{
    const g=[0,0];
    for (const goal of res.goals) if (M.over || goal[2]<=Math.floor(M.t/60)) g[goal[3]]++;
    if (f.c===id) live.push([f.h,f.a,...g]);
    return {f,g};
  });
  if (!table) return col('다른 경기',fixtures.sort((a,b)=>(b.f.c===id)-(a.f.c===id)).map(({f,g})=>row('<span class="n x">'+esc(compName(S,f.c))+'</span>'+crest(S.C[f.h])+'<span class="nm">'+esc(S.C[f.h].n)+'</span>'+value(g.join(' – '))+crest(S.C[f.a])+'<span class="nm">'+esc(S.C[f.a].n)+'</span>')).join('') || empty('같은 날 열리는 다른 경기가 없습니다.'));
  if (!K || !K.tb) return col('라이브 순위',empty('이 대회에는 순위표가 없습니다.'));
  live.push([D.f.h,D.f.a,...M.T.map(t=>t.g)]);
  const group=K.gr && K.gr.find(g=>g.includes(D.f.h));
  return col(esc(K.n)+' · 라이브 순위',row(value('순위')+'<b class="nm">구단</b>'+['경기','승','무','패','득','실','승점'].map(value).join(''))+
    liveTable(S,id,live).filter(([c])=>!group || group.includes(c)).map(([c,r],i)=>row(value(i+1)+crest(S.C[c])+'<b class="nm '+(c===S.me.club?'ye':'')+'">'+esc(S.C[c].n)+'</b>'+r.map(value).join(''))).join(''));
}
export function panel(S,D) {
  return [null,()=>overview(D),()=>ratings(D),()=>stats(D),()=>zones(D),()=>around(S,D,true),()=>around(S,D,false)][D.page]();
}
