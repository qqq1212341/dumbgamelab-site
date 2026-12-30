// 경기 당일에만 쓰는 상태. 정산 전까지 선수 기록과 저장된 전술은 그대로 둔다.
import { G, $, ACT, reg, go, draw, top, dlg, menu, close, toast, btn, ic, esc, crest, nameOf, ink, kv, pic } from './core.js';
import { optOf } from './menu.js';
import * as store from '../store.js';
import { tacticsView } from './tactics.js';
import { wrap, side, others, settle, todayFx } from '../sim/day.js';
import { fromEngine } from '../sim/quick.js';
import { lineup, autoPick, person, short } from '../sim/world.js';
import { agg } from '../sim/comps.js';
import { clamp } from '../sim/rng.js';
import { last } from '../sim/player.js';
import { createMatch, clockText, DT, runAll } from '../sim/engine.js';
import { kits, paint, sample } from './pitch.js';
import { sfx } from '../sfx.js';
import { matchDone } from '../hooks.js';
import { pre, report, panel, styles, pages, possession, describe } from './match2.js';

const day = () => G.ui.match;
const copy = x => JSON.parse(JSON.stringify(x));
const team = D => D.M.T[D.me];
const plans = D => D.pending || D.plan;
const settings = D => { for (const key of ['hl','spd','cam']) D[key]=optOf(key); };
const onScreen = D => D && day()===D && G.S===D.S && top() && top().n==='match';
function preview(S,D) {
  D.sides=wrap(S,r=>D.clubs.map(c=>side(S,r,c.id,D.f)));
  D.sides[D.me].ai=false; D.sides[D.me].cap=(S.T.cap || []).slice();
}
export function openMatch(f) {
  const S=G.S;
  if (!f || f.g || S.FX[f.i]!==f || todayFx(S)!==f) return;
  if (day() && day().M && day().f===f) return go('match');
  const clubs=[S.C[f.h],S.C[f.a]], me=f.h===S.me.club?0:1;
  const D=G.ui.match={ S,f,clubs,me,colors:kits(clubs),page:0,paused:true,phase:'pre',talked:{},history:[],clip:[],elapsed:0 };
  // 경기 전 화면을 다시 열어도 같은 주심과 날씨를 표시한다.
  wrap({rng:(S.sn*100000+f.i)>>>0},r=>{
    D.ref=person(r,clubs[0].nat);
    D.sky=r.pick(['맑음','흐림','구름 조금','비'])+' · '+r.int(7,28)+'°C';
  });
  go('match',{},top() && top().n==='match');
}
export function pauseMatch() {
  const D=day();
  if (!onScreen(D) || !G.live || D.paused || D.phase!=='play') return;
  D.paused=true; cancelAnimationFrame(D.raf); update(D);
}
function leave() {
  G.live=0; delete G.ui.match; G.stack=[]; go('home');
}
function check(D) {
  const S=D.S, L=lineup(S,S.T);
  if (L.xi.length===11 && !L.hole && L.be.length===S.T.be.filter(i=>i>=0).length && new Set(S.T.be.filter(i=>i>=0)).size===L.be.length) return true;
  const bad=L.miss.concat(S.T.be.filter(i=>i>=0 && !L.be.includes(S.P[i])).map(i=>S.P[i]).filter(Boolean));
  dlg('출전 명단 확인',bad.length ? bad.map(p=>kv(nameOf(p),p.inj?'부상':p.sus?'출전 정지':'출전 불가')).join('') : '선발 11명을 중복 없이 선택하세요.',
    btn('mauto','자동 선발')+btn('mtactic','전술 수정','p'));
  return false;
}
function kickoff(D) {
  if (D.M || D.f.g || !check(D)) return;
  const S=D.S, f=D.f;
  preview(S,D); D.plan=copy(S.T); D.plan.cap=D.sides[D.me].cap; D.others=others(S);
  // 다른 경기의 난수 소비가 끝난 뒤 이 경기 전용 난수 상태를 이어 간다.
  D.M=wrap(S,r=>createMatch(r,D.sides[0],D.sides[1],{ko:!!f.k,agg:agg(S,f),neutral:f.n}));
  G.live=1; D.phase='play'; D.msg=''; D.slow=12;
  D.frame=sample(D.M); settings(D); close(); draw(); sfx('whistle');
}
function finish(D) {
  cancelAnimationFrame(D.raf); G.live=0; D.paused=true; D.phase='post'; D.page=1; D.goal=null; D.pending=null;
  D.frame=sample(D.M); D.prev=null; D.fast=false; draw(0); sfx('whistle_end'); if (D.M.T[D.me].g>D.M.T[1-D.me].g) setTimeout(()=>sfx('win'),1600);
}
function settleOnce(D) {
  const {S,M,f}=D;
  if (!onScreen(D) || !M || !M.over || D.done || f.g || S.FX[f.i]!==f) return;
  D.done=true;
  S.rng=M.r.state();
  wrap(S,r=>{
    const t=team(D), change=D.talked.post || 0;
    const before=new Map(t.u.map(q=>[q,q.p.mor]));
    settle(S,r,f,fromEngine(r,M));
    for (const q of t.u.concat(t.out)) {
      q.p.mor=clamp(q.p.mor+change,0,6);
      // 경기가 끝날 때 함께 뛰던 주장이 사기 하락을 한 단계 완화한다.
      if (!q.off && before.has(q) && t.leadership && q.p.mor<before.get(q) && r()<.25*t.leadership) q.p.mor++;
    }
  });
  const won=M.T[D.me].g>M.T[1-D.me].g; leave(); G.save(); matchDone(won);
}
function instant(D) {
  close();
  if (!D.M) { if (!check(D)) return; kickoff(D); }
  pauseMatch();
  const M=D.M;
  if (M.over) return finish(D);
  team(D).ai=true; M.mode='play'; runAll(M); finish(D);
}
function talk(D) {
  pauseMatch();
  const phase=D.phase, lead=D.M ? team(D).g-D.M.T[1-D.me].g : 0;
  const rec=phase==='pre' ? (D.clubs[D.me].rep>D.clubs[1-D.me].rep+7 ? 0 : 2) : lead>0 ? 2 : lead<0 ? 0 : 1;
  const options=phase==='post'?['이 정도로는 부족하다.','다음 경기에 집중하자.','오늘 정말 잘했다.']:['더 적극적으로 뛰자.','계획대로 하자.','부담 없이 즐기자.'];
  const tones=['단호하게','차분하게','편안하게'];
  D.rec=rec;
  dlg('팀 토크','<p>수석 코치 추천 · '+tones[rec]+'</p>'+options.map((t,i)=>btn('mtone:'+i,'<span><b>'+tones[i]+'</b><br>'+t+'</span>',i===rec?'p':'')).join(''),btn('mtone:3','건너뛰기'));
}
function tone(D,i) {
  const phase=D.phase;
  if (phase in D.talked) return;
  if (phase==='pre') { if (!check(D)) return; kickoff(D); pauseMatch(); }
  const result=i===3 ? 0 : i===D.rec ? 1 : Math.abs(i-D.rec)===2 ? -1 : 0;
  D.talked[phase]=result;
  if (phase!=='post') team(D).boost=result*.035;
  if (i===3) return onward(D);
  dlg('선수단 반응',['선수들이 부담을 느낍니다.','선수들이 차분히 고개를 끄덕입니다.','선수들의 사기가 올랐습니다.'][result+1],
    btn('monward',phase==='post'?'홈으로':'경기 시작','p'),'md',{lock:true});
}
function onward(D) {
  close();
  if (D.phase==='post') return settleOnce(D);
  if (D.phase==='break') {
    comment(D,{ht:'후반 시작',et:'연장 전반 시작',et2:'연장 후반 시작'}[D.M.mode]);
    D.M.mode='play'; D.phase='play'; D.page=0; D.slow=12;
  }
  resume(D);
}
function resume(D) {
  if (D.phase!=='play' || D.M.over) return;
  close(); settings(D); D.paused=false; D.last=performance.now(); draw();
}
function toggle(D) {
  if (D.phase==='pre') { if (check(D)) talk(D); }
  else if (D.phase==='post' || D.phase==='break') {
    if (D.phase==='break' && D.M.mode!=='ht' || D.phase in D.talked) onward(D);
    else talk(D);
  } else if (D.paused) resume(D); else pauseMatch();
}
// 전술판은 별도 사본을 편집한다. 퇴장과 예약 교체가 겹치면 다시 확인한다.
function live(D) {
  const t=team(D);
  return {on:t.u.filter(q=>!q.off).map(q=>q.p.id),off:t.out.concat(t.u.filter(q=>q.off)).map(q=>q.p.id),used:t.used,max:5};
}
function edit(D) {
  pauseMatch(); close();
  if (!D.M) return go('tactics');
  D.edit=copy(plans(D)); draw(0);
}
function valid(D,P) {
  const L=live(D), ids=P.xi.filter(id=>id>=0), incoming=ids.filter(id=>!L.on.includes(id));
  return ids.length===L.on.length && new Set(ids).size===ids.length && L.used+incoming.length<=5 &&
    incoming.every(id=>team(D).bench.some(p=>p.id===id));
}
function apply(D) {
  const M=D.M, P=D.pending, t=team(D);
  M.pend=null; D.pending=null;
  if (!valid(D,P)) { toast('명단이 바뀌어 전술 예약을 취소했습니다.'); return; }
  const out=t.u.filter(q=>!q.off && !P.xi.includes(q.p.id));
  for (const id of P.xi) {
    const p=t.bench.find(x=>x.id===id);
    if (p) M.sub(D.me,out.shift(),p,P.sl[P.xi.indexOf(id)]);
  }
  for (let i=0;i<t.u.length;i++) {
    const q=t.u[i], j=P.xi.indexOf(q.p.id);
    if (!q.off && j>=0 && q.slot.join()!==P.sl[j].join()) M.reslot(D.me,i,P.sl[j]);
  }
  t.tac=P.t; t.sp=P.sp; M.setCaptain(D.me,P.cap); P.be=t.bench.map(p=>p.id); D.plan=P;
  D.frame=sample(M); D.history=[]; D.prev=null; comment(D,'전술 변경을 적용했습니다.',D.me);
}
function queue(D,P) {
  if (!valid(D,P)) return toast('교체 인원과 출전 명단을 확인하세요.');
  D.edit=null; D.pending=P;
  if (D.M.dead) apply(D); else { D.M.pend=()=>apply(D); toast('다음에 경기가 멈추면 반영합니다.'); }
  close(); draw();
}
function shout(D,i) {
  const t=team(D);
  if (t.until>D.M.t) return toast('아직 이전 지시가 유효합니다.');
  const lead=t.g-D.M.T[1-D.me].g;
  const ok=i===0 ? lead<=0 : i===1 ? lead>0 : t.st.fo>=5;
  t.shout=ok ? .06 : -.02; t.until=D.M.t+300;
  close(); toast(ok?'선수들이 힘을 냅니다.':'선수들이 어리둥절해합니다.');
}
function openMenu(D) {
  pauseMatch();
  menu('경기 메뉴',[...pages.map((p,i)=>['mp:'+i,p,i===D.page?'p':'']),['ma','상대 분석'],
    ...(D.phase==='post'?[]:[['mtactic','전술과 교체'],['mskip','바로 결과 보기']])]);
}
function switchPage(D,p) {
  if (!D.M || D.edit) return;
  close(); D.page=(p+pages.length)%pages.length; draw(0);
}
const pauseLabel=D=>D.phase==='post'?'마무리':D.phase==='break'?(D.M.mode==='ht'?'팀 토크':'계속'):
  D.paused?ic('play')+'재개':ic('pause')+'멈춤';
const SPD=['느리게','보통','빠르게'];
const strip=D=>'<nav class="strip">'+pages.map((p,i)=>'<button data-a="mp:'+i+'"'+(i===D.page?' class="on"':'')+'>'+p+'</button>').join('')+'</nav>';
const bar=(t,l,r)=>'<header class="hd md-hd">'+l+'<div class="tt"><b>'+t+'</b></div>'+r+'</header>';
function view(S) {
  const D=day(), M=D.M;
  if (!M) {
    preview(S,D);
    return '<div class="main md-room">'+bar('경기 준비','<button class="bk" data-a="mleave" aria-label="홈">'+ic('back')+'</button>',btn('mskip','결과만 보기'))+
      '<div class="bd sc">'+pre(S,D)+'</div><div class="dock"><div class="ln2">'+btn('mauto','자동 선발','grow')+btn('mtactic',ic('board')+'전술','grow')+'</div>'+
      '<button class="go day" data-a="mtoggle"><b class="gt">경기장으로</b>'+ic('whistle')+'</button></div></div>';
  }
  if (D.edit) {
    const P=S.P.slice();
    for (const q of team(D).u) P[q.p.id]={...q.p,cond:q.cond};
    return '<div class="main md-edit">'+bar('전술과 교체','<button class="bk" data-a="mcancel" aria-label="취소">'+ic('back')+'</button>','')+
    '<div class="bd sc">'+tacticsView({...S,P},{T:D.edit,live:live(D)})+'</div><div class="dock"><button class="go day" data-a="mapply"><b class="gt">변경 확정</b>'+ic('swap')+'</button></div></div>';
  }
  const side=i=>'<span class="md-side" style="--cc:'+D.colors[i]+';color:'+ink(D.colors[i])+'">'+crest(D.clubs[i])+'<b>'+esc(short(D.clubs[i].n))+'</b></span>';
  return '<div class="main md-live"><header class="md-top"><button class="mn" data-a="mmenu" aria-label="경기 메뉴">'+ic('menu')+'</button>'+
    '<button class="md-score" data-a="mp:1" aria-label="'+esc(D.clubs[0].n+' 대 '+D.clubs[1].n)+'">'+side(0)+'<span class="md-num"><b><i id="md-g0"></i>:<i id="md-g1"></i></b><small id="md-clock"></small></span>'+side(1)+'</button>'+
    '<button class="mn" data-a="mset" aria-label="경기 설정">'+ic('cog')+'</button></header>'+strip(D)+
    '<div class="fld"><canvas aria-label="경기장"></canvas><div id="md-goal"></div>'+(D.page?'<div class="ov sc" id="md-panel">'+panel(S,D)+'</div>':'')+'</div>'+
    '<div class="md-line"><div id="md-comment"></div><button id="md-pos" data-a="mp:3" aria-label="점유율"><b style="background:'+D.colors[0]+';color:'+ink(D.colors[0])+'"></b><b style="background:'+D.colors[1]+';color:'+ink(D.colors[1])+'"></b></button></div>'+
    '<div class="dock md-dock">'+(D.phase==='post'?btn('ma',ic('search')+'상대 분석','grow'):
      '<button class="bt" data-a="mtactic">'+ic('swap')+'<span>교체 <i id="md-sub"></i></span></button><button class="bt" data-a="mstyle">'+ic('target')+'<span id="md-style"></span></button><button class="bt" data-a="mspd">'+ic('play')+'<span>'+SPD[D.spd]+'</span></button>')+
    '<button class="bt p pz" data-a="mtoggle">'+pauseLabel(D)+'</button></div></div>';
}
function set(q,v) { const el=$(q); if (el && el.textContent!==v) el.textContent=v; }
function comment(D,msg,tm=-1,ms=1450) {
  D.msg=msg; D.msgTeam=tm; D.commentUntil=performance.now()+ms;
}
function feed(D,fast,p) {
  const M=D.M, line=$('#md-comment');
  const status=D.phase==='post' ? (M.pens?'승부차기 '+M.pens.s.join(' – '):'경기 종료') :
    D.phase==='break' ? {ht:'하프타임',et:'연장전',et2:'연장 하프타임'}[M.mode] : '';
  const msg=status || (D.clip.length || D.goal || D.commentUntil>performance.now() ? D.msg : '');
  const text=msg || (M.b.own ? last(M.b.own.p)+', 공을 몰고 갑니다' : D.clubs[M.poss].n+' 공격');
  const tm=status ? -1 : msg ? D.msgTeam : M.poss, color=D.colors[tm] || '#1d1a16', at=performance.now();
  if (line.textContent!==text && (msg || at>(D.lineAt||0))) { line.textContent=text; line.style.borderColor=color; D.lineAt=at+900; }
  set('#md-pos b:first-child',p+'%'); set('#md-pos b:last-child',(100-p)+'%');
  $('#md-pos').style.setProperty('--share',bound(p)+'%');
}
const bound=p=>Math.max(14,Math.min(86,p));
function update(D) {
  const M=D.M, frame=D.frame, p=possession(M);
  const fast=D.fast && !D.paused && !D.goal;
  feed(D,fast,p);
  const stamp=fast && D.history.length ? D.history[0] : frame;
  set('#md-clock',clockText(M,stamp.t,stamp.h));
  set('#md-g0',String(M.T[0].g)); set('#md-g1',String(M.T[1].g));
  set('#md-style',styles[plans(D).t.men]+(D.pending?' · 예약':''));
  set('#md-sub',(5-team(D).used)+'장');
  const pause=$('.md-live .pz'); if (pause && pause.dataset.flag!==String(D.paused)) { pause.innerHTML=pauseLabel(D); pause.dataset.flag=String(D.paused); }
  if (!D.page) paint($('.md-live canvas'),D.colors,fast?null:D.prev,frame,D.paused || D.fast || D.goal ? 1 : Math.min(1,D.elapsed/DT),!D.paused&&!fast,fast);
  const goal=$('#md-goal');
  if (goal && D.goal && !D.page && !goal.children.length) goal.innerHTML='<div class="goalc" style="--cc:'+D.colors[D.goal.tm]+';color:'+ink(D.colors[D.goal.tm])+'">'+(D.goal.tm===D.me?'<div class="gpic">'+pic('scene',0)+'</div>':crest(D.clubs[D.goal.tm],'bigc'))+'<b>골!</b><span>'+D.goal.m+'분 '+esc(D.goal.n)+'</span></div>';
  if (goal && (!D.goal || D.page) && goal.children.length) goal.innerHTML='';
  if (D.page && performance.now()>(D.refresh || 0)) {
    const el=$('#md-panel'), pos=el.scrollTop; el.innerHTML=panel(D.S,D); el.scrollTop=pos;
    D.refresh=performance.now()+500;
  }
}
// 슛 전 5초를 보관했다가 장면이 시작되면 정상 속도로 재생한다.
function tick(D) {
  const M=D.M;
  D.prev=D.frame;
  if (D.clip.length) {
    D.frame=D.clip.shift();
    if (!D.clip.length) comment(D,D.shotText,D.msgTeam);
    return;
  }
  const at=M.ev.length;
  M.step();
  const fresh=M.ev.slice(at), goal=fresh.find(e=>e.type==='goal');
  const snap=sample(M,goal);
  D.frame=snap;
  if (D.fast) {
    if (M.dead || fresh.some(e=>e.type==='sub')) D.history=[];
    D.history.push(snap);
    if (D.history.length>21) D.history.shift();
  } else D.history=[];
  D.slow=Math.max(0,D.slow-1);
  for (const e of fresh) {
    comment(D,describe(e),e.tm);
    if (e.type==='shot' && (D.hl!==0 || e.res==='goal' || e.res==='save' || e.res==='post' || e.pen)) {
      if (D.fast) {
        D.clip=D.history; D.history=[]; D.frame=D.clip.shift(); D.prev=null;
        D.shotText=D.msg; comment(D,D.clubs[e.tm].n+' 공격',e.tm);
      }
      D.slow=10;
    }
    if (e.type==='red' && e.tm===D.me) {
      const i=D.plan.xi.indexOf(e.p); if (i>=0) D.plan.xi[i]=-1;
    }
    if (e.type==='goal') sfx(e.tm===D.me?'goal':'goal_against'); else if (e.type==='shot') sfx('kick');
    if (e.type==='goal') { D.goal=e; D.hold=1650; D.slow=0; }
  }
  if (M.mode!=='play') {
    D.clip=[]; D.history=[]; D.paused=true; D.prev=null; D.fast=false;
    if (M.over) {
      finish(D);
      if (M.pens) penalties(D);
    } else { D.phase='break'; D.page=1; draw(0); }
    return;
  }
  const alert=fresh.filter(e=>e.tm===D.me && (e.type==='red'||e.type==='injury'));
  if (alert.length) {
    pauseMatch();
    dlg('수석 코치 보고',alert.map(e=>'<p>'+esc(describe(e))+(e.type==='red'?' · 남은 선수의 위치를 조정하세요.':' · 교체를 권합니다.')+'</p>').join(''),
      btn('mtactic','전술과 교체','p')+btn('mtoggle','그대로 진행'));
  }
}
function penalties(D) {
  const M=D.M, log=M.pens.log, score=[0,0];
  let i=0;
  const next=()=>{
    if (!onScreen(D) || !$('#md-pens')) return;
    const [s,n,ok]=log[i++]; if (ok) score[s]++;
    set('#md-pens',D.clubs[s].n+' · '+n+' '+(ok?'성공':'실패')+'　'+score.join(' – '));
    if (i<log.length) setTimeout(next,750);
  };
  dlg('승부차기','<b class="c" id="md-pens"></b>',btn('close','결과 보기','p')); next();
}
function loop(D,now) {
  if (!onScreen(D) || D.paused) return;
  const ms=clamp(now-D.last,0,80); D.last=now;
  if (D.hold>0) {
    D.hold-=ms;
    if (D.hold<=0) D.goal=null;
  } else {
    const fast=D.hl<2 && !D.clip.length && !D.slow;
    if (fast!==D.fast) D.elapsed=0;
    D.fast=fast;
    D.elapsed+=ms/1000*(fast?[48,105,210]:[1,2,4])[D.spd];
    while (D.elapsed>=DT && !D.paused && !D.goal) {
      D.elapsed-=DT; tick(D);
      if (fast && (D.clip.length || D.slow)) { D.elapsed=0; D.fast=false; break; }
    }
  }
  if (!D.paused) { update(D); D.raf=requestAnimationFrame(t=>loop(D,t)); }
}
function after() {
  const D=day();
  if (!D || !D.M || D.edit) return;
  cancelAnimationFrame(D.raf); D.lineAt=0; update(D);
  if (!D.paused) D.raf=requestAnimationFrame(t=>loop(D,t));
}
const priorOpt=G.onOpt;
G.onOpt=(key,value)=>{
  if (priorOpt) priorOpt(key,value);
  const D=day();
  if (onScreen(D) && D.M && !D.edit && ['cam','spd','hl'].includes(key)) {
    D[key]=value;
    if (key==='hl' && value===2) { D.fast=false; D.history=[]; }
    update(D);
  }
};
reg('match',{full:true,v:view,after,size:after,
  turn(d){ const D=day(); switchPage(D,D.page+d); },
  bk(){
    const D=day();
    if (D.edit) { D.edit=null; draw(); }
    else if (!D.M) leave();
    else if (D.page && D.phase==='play') switchPage(D,0);
    else if (D.phase==='post') toggle(D);
    else openMenu(D);
    return true;
  },
  a:{
    mleave:leave, mtoggle:()=>toggle(day()), mtone:v=>tone(day(),+v), monward:()=>onward(day()),
    mauto(){ close(); autoPick(G.S,G.S.T); draw(); },
    ma(){ const D=day(); pauseMatch(); dlg('상대 분석 · '+esc(D.clubs[1-D.me].n),report(G.S,D),btn('close','확인','p'),'wd'); },
    mskip(){ pauseMatch(); dlg('바로 결과 보기','남은 경기 운영과 교체를 수석 코치에게 맡깁니다.',btn('close','취소')+btn('minstant','결과 보기','p')); },
    minstant:()=>instant(day()),
    mset(){ pauseMatch(); ACT.open_settings(); },
    mmenu:()=>openMenu(day()),mp:v=>switchPage(day(),+v),mnext:()=>switchPage(day(),day().page+1),
    mtactic:()=>edit(day()),mapply:()=>queue(day(),day().edit),mcancel(){ day().edit=null; draw(); },
    mspd(){ const o=store.opt.get(), D=day(); o.spd=(optOf('spd')+1)%3; store.opt.set(o); D.spd=o.spd; draw(); },
    mstyle(){ pauseMatch(); menu('경기 성향',[...styles.map((s,i)=>['mmen:'+i,s,i===plans(day()).t.men?'p':'']),['mcall',ic('whistle')+' 터치라인 외침']]); },
    mmen(v){ const P=copy(plans(day())); P.t.men=+v; queue(day(),P); },
    mcall(){ pauseMatch(); menu('터치라인 외침',['힘을 내자!','침착하게 지키자!','거친 태클은 피하자!'].map((s,i)=>['mshout:'+i,s])); },
    mshout:v=>shout(day(),+v)
  }
});
