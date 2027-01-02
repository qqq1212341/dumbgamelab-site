"use strict";
/* 더빙 파티 — 시사 · 투표 · 커튼콜. 시사 = 원음 목소리 없이 장면 + 녹음들을 대사 시작 시각에 맞춰 Web Audio 로. */
Object.assign(Screens, {
  /** 막 k(VS 면 2막까지) */
  premiere(k, replay = false, from = null) {
    const clip = P.clip;
    // 혼자 한 줄을 녹음하면 매번 질문과 내 대답부터. 전체 보기와 보관함은 처음부터 튼다.
    if (from === null) {
      const quick = P.mode === "solo" && P.quick && P.partners && !replay && !P.adlib && (!P.dare || P.dare.duel || !state.plays);
      from = quick ? Math.max(0, clip.lines[clip.lines.length - 2].start - 0.1) : 0;
    }
    const room = P.mode === "room" && !replay;   // 친구 폰 — 모든 폰이 같이 돌고 막이 끝나면 저절로 넘어간다
    const duration = clip.dur - from;
    const time = (t) => room ? `${UI.fmt(t)} / ${UI.fmt(clip.dur)}` : `${UI.fmt(t - from)} / ${UI.fmt(duration)}`;
    const acts = Party.acts();
    let cancelResume;
    UI.show("premiere", `
      ${UI.plaque(__t('시사'))}
      ${P.auto || (P.quick && replay) ? "" : UI.steps(3)}
      <div class="body${P.quick ? " quick-show" : ""}">
        ${UI.marquee(`<img class="scene" id="sceneImg" src="${IMG(clip.cuts[0].img)}" alt="">
          <div class="scene-hud"><span class="chip">${acts > 1 ? __t('{0}막 VS', k + 1) : UI.esc(clip.title)}</span><span class="speaker" id="speaker" hidden></span></div>`)}
        <div class="playbar">${UI.icon("play")}<span id="timeTag">${time(from)}</span><div class="bar"><i id="playFill" style="width:0%"></i></div></div>
        <div class="sub-line gm-card" id="subLine"></div>
        ${Audience.html()}
        <div class="cast-row" id="castRow">${P.auto ? "" : (P.quick ? [Party.role(clip.lines[clip.lines.length - 1].role)] : clip.roles).map((r) => { const p = P.players[Party.speaker({ role: r.id }, k)]; return `<span class="cast" data-role="${r.id}">${UI.av(p, "sm")}${UI.esc(p.name)}<span>${UI.esc(r.short)}</span></span>`; }).join("")}</div>
      </div>
      <footer class="foot">
        ${room ? "" : `<button class="btn btn-blue" data-act="again">${from > 0 ? __t('전체 보기') : __t('다시 보기')}</button>`}
        <button class="btn btn-gold ${room ? "btn-wide" : ""}" data-act="go" id="goBtn" aria-disabled="true">${k + 1 < acts ? __t('다음 막') : replay || P.mode === "solo" ? __t('커튼콜') : __t('투표하기')}</button>
      </footer>`, {
      back: () => {
        if (replay) return P.dub ? Dubs.back() : Screens.curtain();
        if (room) return RoomPlay.leave();
        if (P.quick) return Screens.booth(0, 0);
        Screens.greenroom();
      },
      onLeave: () => { if (cancelResume) cancelResume(); },
      again: () => Screens.premiere(k, replay, 0),
      go: () => next(),
    });
    const img = document.getElementById("sceneImg");
    const speaker = document.getElementById("speaker");
    const sub = document.getElementById("subLine");
    const timeTag = document.getElementById("timeTag");
    const fill = document.getElementById("playFill");
    const castRow = document.getElementById("castRow");
    const sounds = [];
    for (const line of clip.lines) {
      const tk = Party.take(line, k);
      if (tk && tk.buffer) sounds.push({ buffer: tk.buffer, t: tk.recAt - CONFIG.latency });
    }
    if (clip.my) sounds.push({ buffer: clip.bed, t: 0 });   // 대사 구간만 지운 원래 소리
    let shown = null, spoke = null;   // spoke = 방금 끝난 대사(객석이 한 번만 반응한다)
    const mine = (l) => !(P.partners && P.partners[l.id]);
    const own = clip.lines.filter(mine), punch = own[own.length - 1];
    let cue = null;
    if (punch) cueOf(clip, punch).then((c) => { cue = c; });
    const next = () => (k + 1 < acts ? Screens.premiere(k + 1, replay) : replay ? Screens.curtain() : Game.afterPremiere());
    const here = UI.token();
    let position = from;
    const play = () => Scene.play(clip, position, clip.dur, {
      img, sounds,
      onTick: (t) => {
        if (t > position && !state.plays && !replay && !P.firstPlayback) {
          P.firstPlayback = true;
          funnelTrack("first_playback", { mode: P.mode });
        }
        position = t;
        timeTag.textContent = time(t);
        fill.style.width = `${((t - from) / duration) * 100}%`;
        const line = clip.lines.find((l) => t >= l.start - 0.1 && t <= l.end + 0.2);
        if (line !== shown) {
          shown = line;
          if (line) {
            const p = P.players[Party.speaker(line, k)];
            speaker.innerHTML = (P.partners && P.partners[line.id]) ? `<b>${UI.esc(Party.role(line.role).name)}</b>` : `${UI.av(p, "sm")}<b>${UI.esc(p.name)}</b>`;
            speaker.hidden = false;
            sub.classList.toggle("mine", mine(line) && !!line.text);
            if (mine(line)) sub.innerHTML = Caption.words(__t(line.text)); else sub.textContent = line.text;
            castRow.querySelectorAll(".cast").forEach((c) => c.classList.toggle("on", !(P.partners && P.partners[line.id]) && c.getAttribute("data-role") === line.role));
          } else {
            speaker.hidden = true;
            if (!punch || t < punch.end) { sub.textContent = ""; sub.classList.remove("mine"); }   // 마지막 내 대사는 객석이 웃는 동안 그대로 둔다
          }
        }
        if (line && mine(line)) speak(line, t);
        /* 객석 — 앞 배우가 판을 깔면 놀라고, 내 대사가 끝나면 웃는다(마지막 대사는 finale 가 받는다) */
        const over = clip.lines.filter((l) => t > l.end).pop();
        if (over && over !== spoke) {
          spoke = over;
          const after = clip.lines[clip.lines.indexOf(over) + 1];
          if (over !== punch && mine(over)) Audience.set("laugh", 900);
          else if (after && mine(after)) Audience.set("gasp", 900);
        }
      },
      onEnd: () => {
        document.getElementById("goBtn").removeAttribute("aria-disabled");
        if (!room && !replay && punch) return finale();
        if (punch) Audience.set("clap");
        if (room) setTimeout(() => { if (UI.token() === here) next(); }, 1200);
      },
      onAbort: () => {
        // 앱을 내리면 장면과 소리가 함께 끊긴다. 혼자 볼 때는 같은 지점부터 이어 본다.
        if (P.mode !== "solo" || !window.DGL_PAUSE || !DGL_PAUSE.paused()) {
          document.getElementById("goBtn").removeAttribute("aria-disabled");
          return;
        }
        cancelResume = DGL_PAUSE.on(paused => {
          if (paused) return;
          cancelResume();
          cancelResume = null;
          if (UI.token() === here) play();
        });
      },
    });
    play();

    /** 내 대사 자막 — 녹음에서 말이 난 구간에 맞춰 낱말이 나온다 */
    function speak(line, t) {
      const tk = Party.take(line, k), span = tk && tk.span ? takeSpan(tk) : { on: line.start, off: line.end };
      Caption.reveal(sub, (t - span.on) / Math.max(0.3, (span.off - span.on) * 0.85));
    }

    /** 끝 — 객석이 터진다 → «한 번 더!»(내 대사만 얼굴을 당겨 다시) → 박수 → 커튼콜. 말이 없었으면 객석이 머쓱해하고 바로 넘어간다 */
    function finale() {
      const tk = Party.take(punch, k);
      const wait = (ms, fn) => setTimeout(() => { if (UI.token() === here) fn(); }, ms);
      const done = () => { if (P.mode === "solo") next(); };   // 파티는 «투표하기»를 사람이 누른다
      if (!tk || !tk.span) {
        Audience.set("flat"); Sound.sfx("awkward");
        return wait(1700, done);
      }
      Audience.set("laugh"); Sound.sfx("laugh");
      wait(1150, () => {
        const box = img.parentElement, face = Party.role(punch.role).portrait, at = Scene.cutOf(clip, (punch.start + punch.end) / 2).img;
        /* 얼굴 자리는 그 그림이 지금 컷일 때만 안다 — 아니면 위쪽 가운데로 당긴다 */
        box.style.setProperty("--px", (face && face.img === at ? face.x : 50) + "%");
        box.style.setProperty("--py", (face && face.img === at ? face.y : 32) + "%");
        box.classList.add("punch");
        const tag = document.createElement("b");
        tag.className = "once-more";
        tag.textContent = __t('한 번 더!');
        box.append(tag);
        sub.classList.toggle("mine", !!punch.text);
        sub.innerHTML = Caption.words(__t(punch.text));
        Audience.set("idle");
        const span = takeSpan(tk);
        const from = Math.max(0, Math.min(punch.start, span.on) - 0.25);
        Scene.play(Scene.only(clip, punch, from), from, Math.min(clip.dur, Math.max(punch.end, span.off) + 0.15), {
          img, sounds: [{ buffer: tk.buffer, t: tk.recAt - CONFIG.latency }],
          onTick: (t) => speak(punch, t),
          onEnd: () => { Audience.set("clap"); Sound.sfx("ovation"); wait(1500, done); },
          onAbort: done,
        });
      });
    }
  },

  /** 투표 — 한 폰을 돌린다. 남이 뭘 골랐는지는 끝까지 가린다 */
  vote(voter) {
    const me = P.players[voter];
    const cands = P.players.map((p, i) => ({ p, i })).filter((c) => c.i !== voter || P.players.length < 2);
    const cards = cands.map(({ p, i }) => `
      <button class="vote-card" data-act="pick" data-i="${i}">${UI.av(p, "lg")}<b>${UI.esc(p.name)}</b><span class="chip">${Party.rolesOf(i).map((r) => UI.esc(Party.role(r).name)).join(" · ")}</span></button>`).join("");
    UI.show("vote", __t('\n      {0}\n      {1}\n      <div class="body center">\n        <div class="voter">{2}<b>{3} 배우님 한 표</b></div>\n        <div class="vote-count"><b>{4}/{5}</b><span>투표 · 끝까지 가림</span></div>\n        <div class="vote-grid">{6}</div>\n      </div>', UI.plaque(__t('BEST VOICE 투표')), UI.steps(4), UI.av(me), UI.esc(me.name), voter, P.players.length, cards), {
      pick: (el) => { UI.toast(__t('한 표 접수')); Game.vote(voter, +el.dataset.i); },
    });
  },

  curtain() {
    if (P.dare && P.dare.duel) return Duel.result();
    if (P.dare) return Dare.result();   // 목소리 대결 — 결과가 순위판이다
    Screens._loop = null;
    const rank = Party.ranking();
    const order = rank.length >= 3 ? [rank[1], rank[0], rank[2]] : rank.length === 2 ? [rank[1], rank[0]] : [rank[0]];
    const medal = (r) => rank.indexOf(r) + 1;
    const cards = order.map((r) => {
      const m = medal(r);
      return __t('<div class="podium p{0}">\n        {1}\n        {2}\n        <span class="rank">{3}등</span>\n        {4}\n        <b>{5}</b>\n        <span class="role-small">{6}</span>\n        <div class="bar bar-sm"><i style="width:{7}%"></i></div>\n        <span class="timing">타이밍 {8}%</span>\n        {9}\n      </div>', m, m === 1 ? `<img class="trophy" src="${IMG("ic-trophy")}" alt="">` : "", UI.av(r.p, "lg"), m, m === 1 ? `<span class="best">BEST VOICE</span>` : "", UI.esc(r.p.name), (P.quick ? [P.clip.lines[P.clip.lines.length - 1].role] : Party.rolesOf(r.i)).map((id) => UI.esc(Party.role(id).name)).join(" · "), r.timing, r.timing, P.mode === "solo" ? "" : __t('<span class="votes">{0}표</span>', r.votes));
    }).join("");
    /* 큰 단추는 «보내기» 하나 — 다시 보기·다음은 그 아래 단추 */
    let cancelNext;
    UI.show("curtain", `
      ${UI.plaque(__t('커튼콜'))}
      <div class="body">
        ${UI.marquee(`<img class="scene" src="${IMG(P.clip.cuts[P.clip.cuts.length - 1].img)}" alt="">
          <div class="scene-hud"><span class="chip">${UI.esc(P.clip.title)}</span><span class="speaker">${UI.av(rank[0].p, "sm")}<b>${UI.esc(rank[0].p.name)}</b></span></div>`, "sm")}
        <h2 class="best-title">${UI.icon("trophy")}<span>BEST VOICE</span></h2>
        <div class="podiums n${order.length}">${cards}</div>
        ${P.dub ? __t('<button class="chip chip-btn chip-soft dub-drop" data-act="drop">지우기</button>')
          /* 안 연 장면 묶음 하나(screens-offer.js) — 스타터 띠가 서던 자리. 스타터는 젬이 모자랄 때 이 칸 안에 선다 */
          : P.mode === "room" ? "" : Screens.curtainOffer()}
        <button class="btn btn-gold btn-send" data-act="send">${UI.icon("share")}<span>${__t('보내기')}</span></button>
      </div>
      <footer class="foot">
        <button class="btn btn-ghost" data-act="again">${UI.icon("play")}<span>${__t('다시 보기')}</span></button>
        ${P.mode !== "room" ? `<button class="btn btn-blue" data-act="next">${UI.icon("next")}<span>${P.dub ? __t('홈') : __t('다음 클립')}</span></button>`
          : Net.me === 0 ? __t('<button class="btn btn-blue" data-act="again2">{0}<span>방으로</span></button>', UI.icon("next"))
          : __t('<span class="score-chip wait-chip">방장이 다음 판을 열어요</span>')}
      </footer>`, {
      onLeave: () => { if (cancelNext) cancelNext(); },
      edit: () => Screens.booth(0,0),
      again: () => Screens.premiere(0, true),
      next: () => Game.nextClip(),
      send: () => Screens.send(),
      dare: () => Dare.send(),
      starter: () => Screens.shop(() => Screens.curtain(), "curtain"),
      ...Screens.offerActs(),
      /* 지우기 — 한 번 더 눌러야 지운다(되돌릴 수 없다) */
      drop: async (el) => { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = __t('정말 지우기'); return; } await Dubs.remove(P.dub.id); Dubs.back(); },
      again2: () => Net.act("again").catch(() => {}),
    });
    if (P.auto && !P.dub) Screens.quickResult();
    Screens.sendShown();
    Screens.curtainAttend(UI.root());   // 출석 띠(daily.js) — 오늘 몫·내일 몫
    if (P.dub) return;
    cancelNext = Screens.autoNext();   // 첫 결과 뒤 둘째 판으로(guest.js)
    REVIEW.afterResult(state.plays);
    /* 복귀 알림 — 이 판을 «내 기록»으로 남긴다. 허락은 둘째 결과부터 묻는다(notify.js shouldAsk) */
    if (NOTIFY) { NOTIFY.remember(); const here = UI.token(); setTimeout(() => { if (UI.token() === here) NOTIFY.ask("show_done"); }, 1200); }
  },
});
