"use strict";
// The bottom bar owns navigation only on the five browsing screens. Recording keeps its own controls.
const Hub = (() => {
  const labels = () => ({
    home:__t('홈'), discover:__t('발견'), create:__t('만들기'), party:__t('파티'), mine:__t('내 것'),
    photo:__t('사진 더빙'), solo:__t('혼자 하기'), together:__t('친구랑'), act:__t('상황극'),
    featured:__t('추천 장면'), popular:__t('인기 미션'), clips:__t('장면 고르기'), all:__t('전체 보기'),
    dub:__t('나도 더빙하기'), play:__t('미리 듣기'), stop:__t('멈추기'), send:__t('미션 만들기'),
    same:__t('한 폰 파티'), room:__t('친구 폰으로'), replay:__t('내 더빙'),
    empty:__t('첫 더빙을 마치면 여기에 남아요.'), unlock:__t('첫 더빙을 마치면 출석과 오늘의 대사가 열려요.'),
    write:__t('첫 대사를 쓰고 친구에게 보내세요.'), answer:__t('친구가 보낸 대사에 답해 보세요.'),
    pick:__t('사진 두 장에 목소리를 입혀 보세요.'), chain:__t('마지막 말을 이어서 연기해요.'),
    pass:__t('폰을 돌려 가며 녹음해요.'), join:__t('방 코드로 모여요.'), battle:__t('두 결말을 듣고 투표해요.'),
    recent:__t('최근 더빙'), show:__t('오늘의 무대')
  });
  const esc = UI.esc;
  const tabs = ["home","discover","create","party","mine"];
  let current = "home", topMission = null;
  const back = () => open(current);

  function nav(w) {
    const icons = [UI.icon("play"), UI.icon("trophy"), UI.icon("mic"),
      UI.av({name:"",av:1}), UI.av({name:"",av:0})];
    return '<nav class="hub-tabs">'+tabs.map((id,i)=>
      '<button data-act="tab" data-tab="'+id+'"'+(current===id?' aria-current="page"':'')+'>'+
      icons[i]+'<span>'+esc(w[id])+'</span></button>').join("")+'</nav>';
  }
  function button(action,label,color,icon) {
    return '<button class="btn btn-'+color+'" data-act="'+action+'">'+
      (action==="photos"?'<img class="hub-photo" alt="" src="'+IMG("cut4")+'">':icon?UI.icon(icon):"")+'<span>'+esc(label)+'</span></button>';
  }
  function card(action,image,name,detail) {
    return '<button class="hub-card" data-act="'+action+'"><img src="'+IMG(image)+'" alt=""><span><b>'+
      esc(name)+'</b><small>'+esc(detail)+'</small></span>'+UI.icon("next")+'</button>';
  }
  function rail(w, clips, selected) {
    return '<section class="week"><div class="week-head"><b>'+esc(w.clips)+'</b><button data-act="all">'+
      esc(w.all)+UI.icon("next")+'</button></div><div class="week-row">'+clips.map(c=>
      '<button class="week-clip '+(c===selected?"on":"")+'" data-act="feature" data-i="'+CLIPS.indexOf(c)+'">'+
      '<span class="week-thumb"><img src="'+IMG(c.cuts[0].img)+'" alt=""></span><b>'+esc(__t(c.title))+'</b></button>'
    ).join("")+'</div></section>';
  }
  function hero(w,c,mission) {
    const last=c.lines[c.lines.length-1];
    const cue=mission?mission.cue:__t(last.text);
    return '<div class="hub-hero">'+UI.marquee('<img class="scene" id="hubShot" src="'+IMG(c.cuts[0].img)+'" alt="">'+
      '<div class="scene-cap"><b>'+esc(__t(c.title))+'</b><span class="chip">'+UI.icon("clock")+UI.fmt(c.dur)+'</span></div>'+
      '<button class="hub-listen" data-act="preview" aria-label="'+esc(w.play)+'">'+UI.icon("play")+'</button>'+
      '<span class="hub-tag">'+esc(mission?w.popular:c===Guest.fresh()?__t('오늘 무료 개봉'):w.featured)+'</span>')+
      '<button data-act="quick" class="hub-quote">'+UI.icon("chat")+'<span>'+esc(cue)+'</span></button></div>';
  }
  // 첫 그림이 보인 시간만 센다. 직접 듣거나 홈을 떠나면 예약과 무음 영상 모두 정리한다.
  function silentPreview(c) {
    const img=document.getElementById("hubShot");
    const button=document.querySelector(".hub-listen");
    let timer, visible=false, started=false, done=false;
    function cancel() {
      if(done) return;
      done=true;
      clearTimeout(timer);
      observer.disconnect();
      unsubscribe();
      img.removeEventListener("load",schedule);
      if(started) {
        Scene.stop();
        Scene.paint(img,c,-1);
        button.innerHTML=UI.icon("play");
      }
    }
    function schedule() {
      clearTimeout(timer);
      if(done) return;
      if(!visible || document.hidden || (window.DGL_PAUSE && DGL_PAUSE.paused())) {
        if(started) cancel();
        return;
      }
      if(FELL || started || !img.complete || !img.naturalWidth) return;
      timer=setTimeout(()=>{
        if(done || !img.isConnected || document.hidden || Scene.playing()) return;
        started=true;
        if(window.__DGL_CRASH && __DGL_CRASH.crumb) __DGL_CRASH.crumb("홈 자동 재생");   // 여기서 꺼지면 다음 오류 기록이 말해 준다
        button.innerHTML=UI.icon("speaker");
        Scene.play(c,0,c.dur,{img,onEnd:cancel,onAbort:cancel});
      },3000);
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.intersectionRatio>=0.5;
      schedule();
    },{threshold:0.5});
    const unsubscribe=window.DGL_PAUSE ? DGL_PAUSE.on(schedule) : ()=>{};
    img.addEventListener("load",schedule);
    observer.observe(img);
    return cancel;
  }
  async function preview(el,c,w) {
    const here=UI.token();
    const img=document.getElementById("hubShot");
    const end=()=>{
      if(here!==UI.token()) return;
      Scene.stop();
      Scene.paint(img,c,-1);
      delete el.dataset.playing;
      el.innerHTML=UI.icon("play");
      el.setAttribute("aria-label",w.play);
    };
    if(el.dataset.playing) { end(); return; }
    const attempt=el.dataset.playing=String(performance.now());
    el.innerHTML=UI.icon("speaker");
    el.setAttribute("aria-label",w.stop);
    AudioKit.ac();
    const sounds=await Promise.all(c.lines.map(async l=>({t:l.start,buffer:await AudioKit.loadGuide(c.id,l.id)})));
    if(here!==UI.token() || el.dataset.playing!==attempt) return;
    if(sounds.some(s=>!s.buffer)) { end(); UI.toast(__t('원음을 불러오지 못했어요')); return; }
    Scene.play(c,0,c.dur,{sounds,img,onEnd:end,onAbort:end});
  }
  // 열린 장면 — 맨 앞은 처음 하기 좋은 짧은 장면
  function openClips() {
    const clips=clipOrder().map(i=>CLIPS[i]).filter(c=>Shop.clipOpen(c));
    const first=clips.findIndex(c=>{
      const last=c.lines[c.lines.length-1];
      return last.end<=12 && last.end-last.start<=1.5;
    });
    if(first>0) clips.unshift(clips.splice(first,1)[0]);
    return clips;
  }
  // 켰을 때. 처음 온 사람은 홈을 건너뛰고 추천 장면 녹음실로 간다(설치 496명 중 110명이 홈에서 장면을 못 고르고 나갔다 · PostHog 12-25~26).
  function start() {
    if(state.plays>=1 || state.direct) return open("home");
    const c=openClips()[0];
    state.direct=1;
    saveState();
    funnelTrack("first_booth",{clip:c.id});
    return Game.quick(c,true);
  }
  function open(tab) {
    current=tabs.includes(tab)?tab:"home";
    const w=labels(), fresh=state.plays<1;
    const clips=openClips();
    const picked=CLIPS[Screens._feature];
    const mission=!clips.includes(picked) && !Guest.fresh() && topMission && clips.includes(topMission.clip)?topMission:null;
    const opened=Guest.fresh();
    const c=clips.includes(picked)?picked:opened?opened:mission?mission.clip:fresh?clips[0]:Daily.line().clip;
    const go=auto=>mission?Relay.remix(mission.id,back):Game.quick(c,auto);
    const actions={
      tab:el=>open(el.dataset.tab),
      back:()=>{if(current!=="home") Game.home();},
      shop:()=>Screens.shop(back,"chip"), settings:()=>Screens.settings(back), more:()=>XP.more(),
      daily:()=>Screens.daily(), starter:()=>Screens.shop(back,"entry"),
      dub:el=>Dubs.play(+el.dataset.id,"mine"), darenews:el=>Dare.open(el.dataset.code,back),
      feature:el=>{Screens._feature=+el.dataset.i; open("home");},
      quick:()=>go(false), first:()=>go(true),
      solo:()=>Game.clips("solo"), all:()=>Game.clips("solo"),
      friends:()=>open("party"), party:()=>Game.clips("party"), room:()=>Screens.roomMenu(),
      relay:()=>Relay.open(c,"menu",back), photos:()=>Relay.open(c,"photos",back),
      mynew:()=>Maker.pick(current,back), myscene:el=>Maker.shelf(el.dataset.id),
      ...Scenes.acts, ...Duel.acts,
      send:()=>Relay.open(c,"send",back), inbox:()=>Relay.open(c,"inbox",back),
      adlib:()=>Adlib.menu(c,back)
    };
    function display(body, extra={}) {
      UI.show("home",UI.topbar(current==="home"?__t('더빙 파티'):w[current])+
        '<div class="body home-body"><div class="hub-content hub-'+current+'">'+body+'</div></div>'+nav(w),
        {...actions,...extra});
      UI.root().dataset.hub=current;
    }
    if(current==="home") {
      let cancel;
      display((Dare.news()||Duel.news())+hero(w,c,mission)+button("first",w.dub,"gold","mic")+(fresh?"":Duel.entry("home")+Maker.entry()+Scenes.rail())+
        /* 처음 온 사람 = 할 일 하나 — 단추 넷이 붙은 12-16 뒤 첫 고르기가 한국 86→74%·터키 95→83% */
        (fresh?button("friends",w.together,"blue","share"):'<div class="hub-actions">'+button("photos",w.photo,"green")+button("relay",Relay.title(),"green","chat")+
        button("friends",w.together,"blue","share")+button("solo",w.solo,"blue","speaker")+'</div>')+
        rail(w,clips,c)+Screens.dailyEntry(),{
          onLeave:()=>cancel(),
          preview:el=>{ cancel(); preview(el,c,w); }
        });
      cancel=silentPreview(c);
      /* 맨 아래 = 우리 다른 게임 한 줄(js/xpromo-boot.js) — 처음 온 사람에겐 안 보인다 */
      if(!fresh) { const box=UI.root().querySelector('.hub-home'); box.dataset.xp=1; if(window.XP) XP.row(box); }
    } else if(current==="discover") {
      Relay.discover(c,(html, handlers, best)=>{
        if(best!==undefined) topMission=best;
        display(Scenes.board()+'<div class="hub-board">'+html+'</div>'+rail(w,clips,c),handlers);
      },back);
    } else if(current==="create") {
      display(Maker.entry()+card("photos","cut4",w.photo,w.pick)+card("relay","d2",Relay.title(),w.chain)+
        card("send","b2",w.send,w.write)+card("inbox","v2",__t('받은 미션'),w.answer)+rail(w,clips,c));
    } else if(current==="party") {
      display(UI.marquee('<img class="scene" src="'+IMG(c.cuts[0].img)+'" alt=""><div class="scene-cap"><b>'+
        esc(__t(c.title))+'</b></div>')+Duel.entry("party")+card("party","g2",w.same,w.pass)+card("room","b4",w.room,w.join)+
        card("adlib","cut2",Adlib.title(),w.battle)+card("relay","d2",Relay.title(),w.chain));
    } else {
      const dubs=Dubs.row(3);
      display((MyClips.list.length?Maker.entry():"")+(dubs || card("solo","cut1",w.replay,w.empty))+Dare.shelf()+
        (Daily.on()?Screens.dailyEntry():card("first","b2",w.show,w.unlock))+
        button("shop",__t('상점'),"gold","gem")+button("settings",__t('설정'),"blue","gear")+(window.XP?button("more",UI.esc(XP.label()),"green","play"):"")+Screens.starterEntry());
    }
    funnelTrack("hub_view",{tab:current});
  }
  return {open,start,back,get tab(){return current;}};
})();
