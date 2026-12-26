"use strict";
// 공유 코드의 순서는 고정. 유료 무대, 사진, 자작 대사는 공개 목록에 넣지 않는다.
const Relay = (() => {
  const stages = ["speaker","navi","cake","delivery","gym","barber","game","toast","birth","homework"];
  const missions = () => [
    __t('들켰다! 뭐라고 둘러댈까?'), __t('뜻밖의 고백을 해 봐!'), __t('엉뚱한 답을 해 봐!'),
    __t('뉴스 속보처럼 말해 봐!'), __t('둘이 몰래 작전을 짜 봐!'), __t('세상에서 가장 억울한 척해 봐!')
  ];
  const styles = () => [__t('자유 연기'), __t('속삭이기'), __t('노래로 대답하기'), __t('로봇 말투')];
  const title = () => __t('이어 더빙');
  const words = () => ({
    first:__t('첫마디 녹음'), reply:__t('답장 녹음'), pass:__t('다음 배우에게 폰을 넘겨 주세요'),
    start:__t('5초 녹음'), again:__t('다시 녹음'), carry:__t('이 말에 이어서'), alt:__t('다른 결말'),
    photos:__t('사진 두 장'), pick:__t('사진 두 장을 골라 주세요. 이 기기에서만 재생해요.'),
    photoError:__t('사진을 열 수 없어요. 다른 사진을 골라 주세요.'),
    send:__t('친구에게 미션 보내기'), inbox:__t('받은 미션'), paste:__t('친구가 보낸 글을 붙여 넣으세요'),
    line:__t('첫 대사를 적어도 돼요'), invalid:__t('미션 코드를 확인해 주세요'),
    open:__t('미션 열기'), board:__t('공개 무대'), publish:__t('미션 공개하기'),
    privacy:__t('장면과 연기 조건만 공개돼요. 목소리와 직접 쓴 대사는 보내지 않아요.'),
    empty:__t('첫 미션을 올려 보세요!'), offline:__t('연결이 안 돼요. 잠시 후 다시 시도해 주세요.'),
    remix:__t('리믹스'), popular:__t('인기순'), recent:__t('최신순'), busy:__t('잠시만요'),
    consent:__t('두 목소리를 영상으로 저장해도 될까요? 두 배우 모두 동의하면 눌러 주세요.'),
    yes:__t('둘 다 동의해요'), end:__t('나가면 녹음과 사진이 사라져요.'), leave:__t('나가기'),
    next:__t('다음 배우'), preview:__t('두 대사 듣기'), vote:__t('어느 결말이 더 웃겨요?'),
    original:__t('원작으로 시작'), shuffle:__t('미션 바꾸기'), round:__t('{0}번째 대사', count),
    voteNext:__t('다음 사람이 투표해 주세요'), tie:__t('무승부'), winner:__t('우승'), copy:__t('글 복사'),
    local:__t('사진은 이 기기에서만 재생해요'), done:__t('공개했어요')
  });
  let count = 1, leave, ended = false, going = false;
  /* 결과를 떠날 때(이어서·나가기) = 판 경계 → 전면 광고 자리(ads.js). 결과 하나에 한 번 */
  async function away(go) {
    if(going) return;
    if(!ended) return go();
    ended=false; going=true;
    const here=UI.token();
    try { await ADS.afterCurtain("relay",go); } finally { going=false; }
    if(here===UI.token()) go();
  }
  let clip, mission, style, script, photos, lead, reply, active, publicId;
  const $ = selector => UI.root().querySelector(selector);
  const esc = UI.esc;
  const btn = (act, label, color="blue", icon="") =>
    '<button class="btn btn-'+color+'" data-act="'+act+'">'+(icon ? UI.icon(icon) : '')+'<span>'+esc(label)+'</span></button>';
  const pair = (a,b) => '<div class="relay-pair">'+a+b+'</div>';
  const hint = text => '<div class="relay-note">'+esc(text)+'</div>';
  const shot = side => UI.marquee('<img class="scene ph-no-capture" id="relayShot" src="'+src(side)+'" alt="">');
  const cut = side => clip.cuts[clip.cuts.length - 2 + side];
  const src = side => photos ? photos[side] : IMG(cut(side).img);
  const caption = () => missions()[mission]+" · "+styles()[style];
  const code = () => String(stages.indexOf(clip.id))+mission+style;
  const track = (event, params={}) => funnelTrack("relay_"+event, {clip:photos?"photo":clip.id, turn:count, ...params});
  function page(heading, content, actions, back=menu) {
    const toasts=document.getElementById("toasts");
    if(toasts) toasts.textContent="";
    UI.show("relay", UI.plaque(heading)+'<div class="body relay-body ph-no-capture">'+content+'</div><footer class="foot">'+
      btn("back", __t('뒤로'),"ghost")+'</footer>', {...actions, back});
  }
  function init(c,back) {
    leave=back || Game.home;
    clip = Shop.clipOpen(c) ? c : CLIPS.find(x=>x.id==="cake");
    mission = 0; style = 0; script = ""; publicId = null;
    reset();
  }
  function open(c, entry, back) {
    init(c,back);
    track("open");
    if(entry==="send" || entry==="inbox") {
      if(!stages.includes(clip.id)) clip=CLIPS.find(x=>x.id==="cake");
      return compose(entry==="inbox",leave);
    }
    menu();
    if(entry==="photos") $('[data-act="photos"]').click();
  }
  function reset() {
    count = 1; ended = false;
    photos = lead = reply = null;
    if (P && P.relay) P = null;
  }
  function choices(w) {
    const pick = (id, items, value, label) => '<select aria-label="'+esc(label)+'" id="'+id+'">'+items.map((text,i)=>
      '<option value="'+i+'" '+(i===value?'selected':'')+'>'+esc(text)+'</option>').join("")+'</select>';
    return '<div class="relay-choice">'+pick("mission", missions(), mission,w.shuffle)+pick("style",styles(),style,styles()[0])+'</div>';
  }
  function bindChoices() {
    $("#mission").onchange = e=>{mission=+e.target.value; publicId=null;};
    $("#style").onchange = e=>{style=+e.target.value; publicId=null;};
  }
  function menu() {
    reset();
    const w = words();
    const shareable = stages.includes(clip.id);
    page(title(),
      '<div class="relay-stage">'+shot(0)+'<b>'+esc(clip.title)+'</b></div>'+
      choices(w)+
      (script ? hint(script) : '')+
      btn("first",w.first,"gold","mic")+
      pair(btn("next",__t('다음 장면')),btn("photos",w.photos))+
      (shareable ? btn("send",w.send,"green","share") : '')+
      pair(btn("inbox",w.inbox,"ghost"),btn("board",w.board,"ghost"))+
      '<input hidden id="photos" type="file" multiple accept="image/jpeg,image/png,image/webp">', {
        first:()=>turn(false),
        next:()=>{
          const list = CLIPS.filter(c=>Shop.clipOpen(c));
          clip=list[(list.indexOf(clip)+1)%list.length];
          publicId=null; script=""; menu();
        },
        photos:()=>{ UI.toast(w.pick); $("#photos").click(); },
        send:()=>compose(false), inbox:()=>compose(true), board:()=>board(false)
      },()=>{ script=""; publicId=null; leave(); });
    bindChoices();
    $("#photos").onchange = async e=>{
      const files = Array.from(e.target.files), here=UI.token();
      e.target.value="";
      if(files.length!==2) return UI.toast(w.pick);
      try {
        const images=[];
        for(const file of files) images.push(await photoURL(file));
        if(here!==UI.token()) return;
        photos=images; publicId=null; script=""; turn(false);
      } catch (e) { if(here===UI.token()) UI.toast(w.photoError); }
    };
  }
  async function photoURL(file) {
    if(!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size>16*1024*1024) throw Error("photo");
    const url=URL.createObjectURL(file);
    try {
      const image=new Image();
      image.src=url;
      await image.decode();
      const canvas=document.createElement("canvas");
      const scale=Math.min(1,1024/Math.max(image.width,image.height));
      canvas.width=Math.max(1,Math.round(image.width*scale));
      canvas.height=Math.max(1,Math.round(image.height*scale));
      canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
      return canvas.toDataURL("image/jpeg",0.85);
    } finally { URL.revokeObjectURL(url); }
  }

  // A pasted invitation is plain text. The three digits carry the language-independent settings.
  function compose(receive,back=menu) {
    const w=words();
    let fallback = false;
    const draft = receive ? "" : script;
    page(receive?w.inbox:w.send,
      shot(0)+(receive ? hint(w.paste) : hint(clip.title)+choices(w))+
      '<textarea id="draft" maxlength="'+(receive?600:40)+'" placeholder="'+esc(receive?"DP-200":w.line)+'">'+esc(draft)+'</textarea>'+
      (receive ? btn("read",w.open,"gold") :
        btn("share",w.send,"gold","share")+btn("publish",w.publish,"green")+hint(w.privacy)),{
        read:()=>{
          const invitation=$("#draft").value.trim();
          const match=invitation.match(/^DP-([0-9])([0-5])([0-3])(?:\s|$)/i);
          if(!match) return UI.toast(w.invalid);
          const c=CLIPS.find(x=>x.id===stages[+match[1]]);
          if(!c || !Shop.clipOpen(c)) return UI.toast(w.invalid);
          clip=c; mission=+match[2]; style=+match[3]; publicId=null;
          script=clean(invitation.split("\n")[1]||"");
          track("received"); menu();
        },
        share:async()=>{
          if(fallback) { $("#draft").select(); UI.toast(w.copy); return; }
          script=clean($("#draft").value);
          const text=["DP-"+code()+" · "+clip.title,script,caption(),Links.url({relay:code(),say:script})].join("\n");
          track("share");
          const native=window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
          try {
            if(native) return await native.share({text});
            if(navigator.share) return await navigator.share({text});
            await navigator.clipboard.writeText(text);
            UI.toast(__t('초대 글을 복사했어요'));
          } catch(e) {
            if(e && e.name==="AbortError") return;
            const field=$("#draft");
            if(field) { fallback=true; field.maxLength=600; field.value=text; field.readOnly=true; field.select(); UI.toast(w.copy); }
          }
        },
        publish:async el=>{
          el.disabled=true;
          const here=UI.token();
          try {
            await api("/publish/"+code());
            if(here!==UI.token()) return;
            track("publish"); await board(false); if($(".relay-card")) UI.toast(w.done);
          } catch (e) { if(here===UI.token()){el.disabled=false; UI.toast(w.offline);} }
        }
      },back);
    if(!receive) bindChoices();
  }
  const clean = value=>Array.from(value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g," ").trim()).slice(0,40).join("");
  async function api(path="") {
    const ctrl=new AbortController(), timer=setTimeout(()=>ctrl.abort(),6500);
    try {
      const res=await fetch(CONFIG.roomApi+"/v1/stage"+path,{method:path?"POST":"GET",signal:ctrl.signal,referrerPolicy:"no-referrer"});
      if(!res.ok) throw Error("stage");
      return await res.json();
    } finally { clearTimeout(timer); }
  }
  function discover(c, display, back) {
    init(c,back);
    board(true,null,display);
  }
  function remix(id,back,local=false) {
    const c=CLIPS.find(x=>x.id===stages[+id[0]]);
    if(!c || !Shop.clipOpen(c)) return;
    init(c,back);
    mission=+id[1]; style=+id[2]; publicId=local?null:id;
    track(local?"practice":"remix"); turn(false);
  }
  /** 받은 링크 — 붙여 넣기 없이 바로 그 첫마디 녹음으로 */
  function receive(id,say,back) {
    const c=CLIPS.find(x=>x.id===stages[+id[0]]);
    if(!c || !Shop.clipOpen(c)) return false;
    init(c,back);
    mission=+id[1]; style=+id[2]; script=clean(say||"");
    track("received",{via:"link"}); turn(false);
    return true;
  }
  async function board(popular, cached, display) {
    const w=words();
    const render=(body,actions,best)=>display?display(body,actions,best):page(w.board,body,actions);
    let rows=cached;
    if(!rows) {
      render(hint(w.busy),{});
      const here=UI.token();
      try { rows=(await api()).rows; }
      catch (e) { if(here===UI.token()) render(hint(w.offline)+btn("retry",__t('다시 시도')),{retry:()=>board(popular,null,display)},null); return; }
      if(here!==UI.token()) return;
    }
    const list=popular?[...rows].sort((a,b)=>b.plays-a.plays):rows;
    const cards=list.map(({id,plays})=>{
      const c=CLIPS.find(x=>x.id===stages[+id[0]]);
      if(!c || !Shop.clipOpen(c)) return "";
      return '<button class="relay-card" data-act="remix" data-id="'+esc(id)+'"><img src="'+IMG(c.cuts[c.cuts.length-2].img)+'" alt=""><span><b>'+
        esc(c.title)+'</b><br>'+esc(missions()[+id[1]])+'<br>'+esc(styles()[+id[2]])+'</span><strong>'+esc(w.remix)+'<br>'+Number(plays)+'</strong></button>';
    }).join("");
    const day=Math.floor(Date.now()/86400000);
    const practice=cards || !display ? "" : hint(__t('오늘의 무대'))+
      stages.map((_,i)=>(day+i)%stages.length).filter(i=>CLIPS.some(c=>c.id===stages[i] && Shop.clipOpen(c)))
        .slice(0,2).map((index,i)=>{
          const c=CLIPS.find(x=>x.id===stages[index]), m=(day+i)%missions().length, v=(day+i)%styles().length;
          return '<button class="relay-card" data-act="practice" data-id="'+index+m+v+'"><img src="'+IMG(c.cuts[0].img)+'" alt=""><span><b>'+
            esc(__t(c.title))+'</b><br>'+esc(missions()[m])+'<br>'+esc(styles()[v])+'</span>'+UI.icon("mic")+'</button>';
        }).join("");
    const best = rows.reduce((a,b)=>b.plays>0 && (!a || b.plays>a.plays)?b:a,null);
    const featured = best && {
      id:best.id, clip:CLIPS.find(c=>c.id===stages[+best.id[0]]),
      cue:missions()[+best.id[1]]+" · "+styles()[+best.id[2]]
    };
    render(pair(btn("recent",w.recent,popular?"blue":"gold"),btn("popular",w.popular,popular?"gold":"blue"))+
      (cards || hint(w.empty))+btn("make",w.publish,"green")+practice,{
        practice:el=>remix(el.dataset.id,leave,true),
        popular:()=>board(true,rows,display), recent:()=>board(false,rows,display),
        make:()=>{ if(!stages.includes(clip.id)) clip=CLIPS.find(c=>c.id==="cake"); compose(false); },
        remix:el=>remix(el.dataset.id,leave)
      },featured);
  }

  function turn(second, alternate=false) {
    const w=words(), side=second?1-lead.side:0;
    const cue=second?w.pass:script || caption();
    function back() {
      if(reply) return result(false);
      if(lead || photos) return confirmExit(()=>turn(second,alternate));
      menu();
    }
    page(second?(alternate?w.alt:w.reply):w.first,
      shot(side)+hint(cue)+
      (second?btn("listen",__t('다시 듣기'),"green","play"):'')+
      btn("record",w.start,"gold","mic")+
      (!second && !photos && !script?btn("guide",w.original):'')+
      (photos?hint(w.local):hint(second?styles()[style]:clip.title)),{
        listen:listenLead,
        record:()=>record(side,second,alternate),
        guide:async el=>{
          el.disabled=true;
          const here=UI.token(), line=clip.lines[clip.lines.length-2];
          const buffer=await AudioKit.loadGuide(clip.id,line.id);
          if(here!==UI.token()) return;
          if(!buffer) {el.disabled=false; UI.toast(__t('원음을 불러오지 못했어요')); return;}
          lead={side,buffer}; count=2; turn(true);
        }
      },back);
    if(second) listenLead();
    function listenLead() {
      play([lead],()=>{
        const image=$("#relayShot");
        Scene.stop();
        if(image.nextElementSibling) image.nextElementSibling.remove();
        image.src=src(side);
        delete image.dataset.cut;
        delete image.dataset.side;
      });
    }
  }
  function cancel() {
    const session=active;
    if(!session) return;
    active=null; clearTimeout(session.timer);
    session.rec && session.rec.stop(); AudioKit.releaseMic();
    session.resume();
  }
  document.addEventListener("visibilitychange",()=>{ if(document.hidden) cancel(); });
  window.addEventListener("pagehide",cancel);
  async function record(side,second,alternate) {
    if(active) return;
    const session=active={resume:()=>turn(second,alternate)};
    const w=words();
    AudioKit.ac();
    page(w.round,shot(side)+hint(second?styles()[style]:script||caption())+
      '<div class="bar"><i id="time"></i></div>'+btn("finish",w.busy,"gold","mic"),
      {finish:()=>session.rec && session.rec.stop()},cancel);
    const stop=$('[data-act="finish"]');
    stop.disabled=true;
    try {
      await AudioKit.ensureMic();
      if(active!==session) return;
      const rec=session.rec=AudioKit.record();
      if(!await rec.started) throw Error("mic");
      if(active!==session) return;
      stop.disabled=false;
      stop.querySelector("span").textContent=__t('녹음 끝');
      $("#time").style.animation="relay-timer 5s linear forwards";
      session.timer=setTimeout(()=>rec.stop(),5000);
      const blob=await rec.done;
      clearTimeout(session.timer);
      if(active!==session) return;
      stop.disabled=true;
      AudioKit.releaseMic();
      const buffer=await AudioKit.decodeBlob(blob);
      if(active!==session) return;
      if(!buffer || !buffer.length) throw Error("empty");
      active=null;
      track("take");
      review({side,buffer},second,alternate);
    } catch(e) {
      if(active!==session) return;
      cancel();
      if(e.message==="mic" || e.message==="empty") UI.toast(__t('마이크가 아직 안 켜졌어요. 다시 눌러 주세요'), 2600);
      else UI.micHelp(e, $('[data-act="record"]'));
    }
  }
  function play(takes,done) {
    let t=0;
    const cuts=[], sounds=[];
    for(const take of takes) {
      cuts.push({...cut(take.side),t,side:take.side});
      sounds.push({t,buffer:take.buffer});
      t+=take.buffer.duration+0.18;
    }
    const image=$("#relayShot");
    Scene.play({cuts,dur:t},0,t,{
      sounds,img:photos?null:image,
      onTick:time=>{
        if(!photos) return;
        const side=cuts.length>1 && time>=cuts[1].t ? cuts[1].side : cuts[0].side;
        if(image.dataset.side!==String(side)) { image.src=src(side); image.dataset.side=side; }
      }, onEnd:done
    });
  }
  function review(take,second,alternate) {
    const w=words();
    const retry=()=>{track("retry"); turn(second,alternate);};
    function show(effect) {
      const chosen={...take,buffer:AudioKit.voice(take.buffer,effect)};
      const fx=(id,label)=>btn(id,label,id===effect?"gold":"blue");
      page(w.round,shot(take.side)+
        '<div class="relay-effects">'+fx("plain",__t('녹음한 대사'))+fx("hamster",__t('햄찌'))+fx("alien",__t('외계인'))+'</div>'+
        pair(btn("listen",__t('다시 듣기')),btn("retry",w.again))+
        btn("accept",second?w.preview:w.next,"gold","next"),{
          plain:()=>show("plain"), hamster:()=>show("hamster"), alien:()=>show("alien"),
          listen:()=>play([chosen]), retry,
          accept:()=>{
            if(!second) {lead=chosen; count=2; turn(true); return;}
            if(alternate) return vote(Math.random()<0.5?[reply,chosen]:[chosen,reply],[]);
            reply=chosen; result(true);
          }
        },retry);
      play([chosen]);
    }
    show("plain");
  }
  function vote(options,picks) {
    const w=words(), finished=picks.length===2;
    const scores=[0,1].map(n=>picks.filter(x=>x===n).length);
    const choice=(i,label)=>btn("vote"+i,finished?label+" · "+scores[i]:label,"gold");
    page(finished?(scores[0]===scores[1]?w.tie:w.winner+" "+(scores[0]>scores[1]?"A":"B")):w.alt,
      shot(lead.side)+pair(btn("a","A","blue","play"),btn("b","B","blue","play"))+
      (finished?hint(w.carry):hint(w.vote))+pair(choice(0,"A"),choice(1,"B")),{
        a:()=>play([lead,options[0]]), b:()=>play([lead,options[1]]),
        vote0:()=>choose(0), vote1:()=>choose(1)
      },()=>result(false));
    function choose(i) {
      if(finished) {reply=options[i]; result(true); return;}
      picks.push(i);
      if(picks.length===1) page(w.next,hint(w.voteNext)+btn("pass",w.next,"gold"),{pass:()=>vote(options,picks)},()=>result(false));
      else {track("vote"); vote(options,picks);}
    }
  }
  function result(autoplay) {
    const w=words();
    if(P && P.relay) P=null;
    page(title(),shot(lead.side)+hint(w.round+" · "+caption())+
      btn("carry",w.carry,"gold","next")+
      pair(btn("listen",__t('다시 듣기'),"blue","play"),btn("retry",w.again))+
      btn("alt",w.alt,"green")+
      (photos?hint(w.local):btn("save",__t('보내기'),"blue","share")),{
        carry:()=>{
          if(going) return;
          track("carry");
          const next=reply;
          away(()=>{
            if(reply===next) { lead=next; reply=null; count++; script=""; }
            turn(true);
          });
        },
        listen:()=>play([lead,reply]), retry:()=>turn(true), alt:()=>turn(true,true),
        save:()=>page(__t('보내기'),shot(lead.side)+hint(w.consent)+btn("yes",w.yes,"gold"),{yes:save},()=>result(false))
      },()=>confirmExit(()=>result(false)));
    if(autoplay) {
      track("result");
      state.relays=(state.relays||0)+1; saveState(); ended=true;
      play([lead,reply],()=>{
        track("watched");
        if(publicId) { api("/remix/"+publicId).catch(()=>{}); publicId=null; }
      });
    }
  }
  function confirmExit(resume) {
    const w=words();
    page(title(),hint(w.end)+btn("exit",w.leave,"gold"),{exit:()=>away(menu)},resume);
  }
  // The existing ad-lib renderer owns the export clock and watermark choices.
  function save() {
    if(photos) return;
    const p=Party.create("party"), audio={}, lines=[], cuts=[];
    let dur=0;
    for(const {side,buffer} of [lead,reply]) {
      const id="relay"+side;
      cuts.push({...cut(side),t:dur});
      lines.push({...clip.lines[clip.lines.length-2+side],id,start:dur,end:dur+buffer.duration,text:""});
      audio[id]={buffer,recAt:dur+CONFIG.latency};
      dur+=buffer.duration+0.18;
    }
    p.clip=clip;
    p.relay=()=>result(false);
    p.relayCode=code();
    p.adlib={audio,movie:{...clip,cuts,lines,dur},names:[title(),title()],split:cuts[1].t};
    Screens.send();
  }
  return {title,open,discover,remix,receive,code};
})();
