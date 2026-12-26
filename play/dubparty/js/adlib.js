"use strict";
// 애드리브는 기기 안에서만 진행한다. 원본 클립과 보관함의 대사 시각은 바꾸지 않는다.
const Adlib = (() => {
  const title = () => __t('애드리브 대결');
  const label = i => i ? __t('결말 B') : __t('결말 A');
  const button = (act, text, color = "blue", extra = "") =>
    `<button class="btn btn-${color}" data-act="${act}" ${extra}><span>${UI.esc(text)}</span></button>`;
  const challenge = clip => {
    switch (clip.id) {
      case "cake": case "coffee": case "exam": case "homework": case "amnesia":
        return [__t('들켰다! 뭐라고 둘러댈까?'), __t('누가 더 뻔뻔해?')];
      case "rain": case "birth": case "envelope": case "wedding":
        return [__t('뜻밖의 고백을 해 봐!'), __t('어느 고백이 더 놀라워?')];
      case "navi": case "speaker": case "delivery": case "barber":
        return [__t('엉뚱한 답을 해 봐!'), __t('누가 더 엉뚱해?')];
      default: return [__t('한마디로 반전을 만들어 봐!'), __t('어느 반전이 더 웃겨?')];
    }
  };
  function page(heading, clip, body, actions, time = clip.lines[clip.lines.length - 2].start) {
    const shot = UI.marquee(`<img class="scene" id="adScene" src="${IMG(Scene.cutAt(clip,time))}" alt="">`);
    UI.show("adlib", UI.plaque(heading) + `<div class="body ad-body"><b class="ad-title">${UI.esc(clip.title)}</b>${shot}${body}</div>
      <footer class="foot">${button("back", __t('뒤로'), "ghost")}</footer>`, { back: Game.home, ...actions });
  }
  function menu(clip, back=Game.home) {
    if (!Shop.clipOpen(clip)) return Screens.pack(Shop.packOf(clip).id, Game.home);
    const lead = clip.lines[clip.lines.length - 2];
    page(title(), clip, `<div class="sub-line gm-card">${UI.esc(lead.text)}</div>
      <b>${challenge(clip)[0]}</b>
      ${button("duel", __t('한 폰으로 둘이 대결'), "gold")}
      ${button("compare", __t('혼자 원작과 비교'))}
      ${button("hint", __t('원작 대사 보기'), "ghost")}`, {
      back, duel: () => start(clip, true), compare: () => start(clip, false),
      hint: el => { el.textContent = clip.lines[clip.lines.length - 1].text; },
    });
  }
  async function start(clip, duel) {
    if (!Shop.clipOpen(clip)) return menu(clip);
    const here = UI.token();
    const p = Party.create(duel ? "party" : "solo");
    const last = clip.lines[clip.lines.length - 1];
    const lines = [...clip.lines.slice(0,-1), { ...last, end: last.start + 5, text: challenge(clip)[0] }];
    Party.pick({ ...clip, lines, dur: last.start + 5.25 });
    p.quick = true;
    p.adlib = { original: clip, duel, picks: [] };
    const [ok, original] = await Promise.all([Party.partners(p), AudioKit.loadGuide(clip.id,last.id)]);
    if (here !== UI.token() || P !== p) return;
    if (!ok || !original) { UI.toast(__t('원음을 불러오지 못했어요')); return; }
    p.adlib.guide = { buffer: original, recAt: last.start + CONFIG.latency };
    funnelTrack("adlib_start", { clip: clip.id, mode: p.mode });
    turn(0);
  }
  function turn(i) {
    P.turn = i;
    const {original, duel} = P.adlib;
    page(duel ? P.players[i].name : title(), original, `
      <div class="sub-line gm-card">${UI.esc(original.lines[original.lines.length - 2].text)}</div>
      <b>${challenge(original)[0]}</b>
      ${button("go", __t('5초 동안 자유롭게 녹음'), "gold")}
      ${button("hint", __t('원작 대사 보기'), "ghost")}`, {
      go: () => Screens.booth(i,0),
      hint: el => { el.textContent = original.lines[original.lines.length - 1].text; },
      back: () => menu(original),
    });
  }

  // 앞 장면은 한 번만, 두 번째 결말은 바로 앞 질문부터. 시사와 영상 저장이 같은 시간표를 쓴다.
  function assemble() {
    const a = P.adlib, c = a.original, last = c.lines[c.lines.length - 1], lead = c.lines[c.lines.length - 2];
    const lines = [], cuts = [], audio = {};
    let dur = 0;
    a.order.forEach((actor, i) => {
      const from = i ? lead.start : 0;
      const offset = dur - from;
      if (i) a.split = dur;
      cuts.push({ ...Scene.cutOf(c,from), t: dur });
      for (const cut of c.cuts) if (cut.t > from) cuts.push({ ...cut, t: cut.t + offset });
      for (const l of i ? [lead,last] : c.lines) {
        const final = l === last;
        const take = final ? (actor < 0 ? a.guide : P.takes[actor][last.id]) : P.partners[l.id];
        const id = i + "-" + l.id;
        audio[id] = { ...take, recAt: take.recAt + offset };
        const end = final ? Math.max(l.start + 1, take.recAt - CONFIG.latency + take.buffer.duration) : l.end;
        const text = final && actor >= 0 ? (a.duel ? label(i) : __t('내 목소리')) : l.text;
        lines.push({ ...l, id, start:l.start + offset, end:end + offset, text });
      }
      dur = lines[lines.length - 1].end + 0.4;
    });
    a.audio = audio;
    a.movie = { ...c, dur, lines, cuts };
    a.names = a.duel ? [label(0),label(1)] : [__t('원작'), __t('내 목소리')];
  }
  function recorded() {
    const a = P.adlib;
    funnelTrack("adlib_take", { mode:P.mode, turn:P.turn });
    if (a.duel && !P.turn) return turn(1);
    a.order = a.duel ? (Math.random() < 0.5 ? [0,1] : [1,0]) : [-1,0];
    assemble();
    play();
  }
  function play(part) {
    const a = P.adlib, movie = a.movie;
    const from = part === 1 ? a.split : part === 0 ? a.original.lines[a.original.lines.length - 2].start : 0;
    const to = part === 0 ? a.split : movie.dur;
    const sounds = movie.lines.filter(l => l.start >= from && l.start < to).map(l => {
      const tk = a.audio[l.id];
      return {buffer:tk.buffer, t:tk.recAt - CONFIG.latency};
    });
    page(title(), movie, '<b id="ending"></b><div class="sub-line gm-card" id="caption"></div><div class="bar"><i id="progress"></i></div>', {
      back: () => a.complete ? result() : menu(a.original),
    }, from);
    const ending = document.getElementById("ending"), caption = document.getElementById("caption");
    const progress = document.getElementById("progress");
    Scene.play(movie,from,to,{
      img:document.getElementById("adScene"), sounds,
      onTick(t) {
        ending.textContent = a.names[Number(t >= a.split)];
        const current = movie.lines.find(l => l.start <= t && t < l.end);
        caption.textContent = current ? current.text : "";
        progress.style.width = (t-from)/(to-from)*100 + "%";
      },
      onAbort: () => page(title(), movie, button("resume",__t('다시 보기'),"gold"), {resume:()=>play(part)}),
      onEnd() {
        if (!a.complete) {
          a.complete = true;
          state.plays++; saveState(); Daily.bump("show");
          Shop.milestone("firstShow",SHOP.earn.firstShow);
          funnelTrack("adlib_complete", {mode:P.mode, clip:a.original.id});
        }
        result();
      },
    });
  }
  function result() {
    const a = P.adlib, voting = a.duel && a.picks.length < 2;
    const row = i => `<div class="ad-row">${button("listen", "▶ " + a.names[i], "blue", 'data-i="'+i+'"')}
      ${voting ? button("choose", i ? __t('B에 한 표') : __t('A에 한 표'), "gold", 'data-i="'+i+'"') : ""}</div>`;
    const reveal = a.duel && !voting ? `<b>${a.picks[0] !== a.picks[1] ? __t('무승부!') : __t('{0} 승리!', P.players[a.order[a.picks[0]]].name)}</b>
      <div>${a.order.map((x,i)=>a.names[i]+" · "+P.players[x].name).join("　")}</div>` : "";
    page(voting ? challenge(a.original)[1] : __t('내 더빙 완성!'), a.original, `
      ${voting ? '<b>'+__t('{0} 배우님 차례예요',P.players[a.picks.length].name)+'</b>' : reveal}
      ${row(0)}${row(1)}
      ${voting ? __t('투표가 끝나면 배우를 공개해요') : button("save",__t('두 결말 영상 공유'),"green") + button("again",__t('다시 찍기')) + button("next",__t('다음 장면'),"gold")}`, {
      listen: el => play(+el.dataset.i),
      choose(el) {
        a.picks.push(+el.dataset.i);
        if (a.picks.length === 2) {
          funnelTrack("adlib_vote", {clip:a.original.id});
          result();
        } else page(title(), a.original, button("pass",__t('{0} 배우님 차례예요',P.players[1].name),"gold"), {pass:result});
      },
      save: () => Screens.send(),
      again: () => start(a.original, a.duel),
      next: async () => {
        const here = UI.token();
        const open = CLIPS.filter(c=>Shop.clipOpen(c)), go = () => menu(open[(open.indexOf(a.original)+1)%open.length]);
        await ADS.afterCurtain("adlib", go);
        if (here !== UI.token()) return;
        go();
      },
    }, a.original.lines[a.original.lines.length - 1].start);
  }
  return { menu, recorded, result, title };
})();
