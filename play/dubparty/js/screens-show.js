"use strict";
/* 더빙 파티 — 시사 · 투표 · 커튼콜. 시사 = 원음 목소리 없이 장면 + 녹음들을 대사 시작 시각에 맞춰 Web Audio 로. */
Object.assign(Screens, {
  /** 막 k(VS 면 2막까지) */
  premiere(k, replay = false, from = 0) {
    const room = P.mode === "room" && !replay;   // 친구 폰 — 모든 폰이 같이 돌고 막이 끝나면 저절로 넘어간다
    const clip = P.clip;
    const acts = Party.acts();
    UI.show("premiere", `
      ${UI.plaque(__t('시사'))}
      ${UI.steps(3)}
      <div class="body">
        ${UI.marquee(`<img class="scene" id="sceneImg" src="${IMG(clip.cuts[0].img)}" alt="">
          <div class="scene-hud"><span class="chip">${acts > 1 ? __t('{0}막 VS', k + 1) : UI.esc(clip.title)}</span><span class="speaker" id="speaker" hidden></span></div>`)}
        <div class="playbar">${UI.icon("play")}<span id="timeTag">${UI.fmt(0)} / ${UI.fmt(clip.dur)}</span><div class="bar"><i id="playFill" style="width:0%"></i></div></div>
        <div class="sub-line gm-card" id="subLine"></div>
        <div class="cast-row" id="castRow">${(P.quick ? [Party.role(clip.lines[clip.lines.length - 1].role)] : clip.roles).map((r) => { const p = P.players[Party.speaker({ role: r.id }, k)]; return `<span class="cast" data-role="${r.id}">${UI.av(p, "sm")}${UI.esc(p.name)}<span>${UI.esc(r.short)}</span></span>`; }).join("")}</div>
      </div>
      <footer class="foot">
        ${room ? "" : __t('<button class="btn btn-blue" data-act="again">다시 보기</button>')}
        <button class="btn btn-gold ${room ? "btn-wide" : ""}" data-act="go" id="goBtn" aria-disabled="true">${k + 1 < acts ? __t('다음 막') : replay || P.mode === "solo" ? __t('커튼콜') : __t('투표하기')}</button>
      </footer>`, {
      back: () => {
        if (replay) return P.dub ? Dubs.back() : Screens.curtain();
        if (room) return RoomPlay.leave();
        if (P.quick) return Screens.booth(0, 0);
        Screens.greenroom();
      },
      again: () => Screens.premiere(k, replay),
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
    let shown = null;
    const next = () => (k + 1 < acts ? Screens.premiere(k + 1, replay) : replay ? Screens.curtain() : Game.afterPremiere());
    const here = UI.token();
    Scene.play(clip, from, clip.dur, {
      img, sounds,
      onTick: (t) => {
        timeTag.textContent = `${UI.fmt(t)} / ${UI.fmt(clip.dur)}`;
        fill.style.width = `${(t / clip.dur) * 100}%`;
        const line = clip.lines.find((l) => t >= l.start - 0.1 && t <= l.end + 0.2);
        if (line !== shown) {
          shown = line;
          if (line) {
            const p = P.players[Party.speaker(line, k)];
            speaker.innerHTML = (P.partners && P.partners[line.id]) ? `<b>${UI.esc(Party.role(line.role).name)}</b>` : `${UI.av(p, "sm")}<b>${UI.esc(p.name)}</b>`;
            speaker.hidden = false;
            sub.textContent = line.text;
            castRow.querySelectorAll(".cast").forEach((c) => c.classList.toggle("on", !(P.partners && P.partners[line.id]) && c.dataset.role === line.role));
          } else {
            speaker.hidden = true;
            sub.textContent = "";
          }
        }
      },
      onEnd: () => {
        document.getElementById("goBtn").removeAttribute("aria-disabled");
        if (P.auto && !replay) return next();
        if (room) setTimeout(() => { if (UI.token() === here) next(); }, 1200);
      },
      onAbort: () => document.getElementById("goBtn").removeAttribute("aria-disabled"),
    });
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
    const rank = Party.ranking();
    const order = rank.length >= 3 ? [rank[1], rank[0], rank[2]] : rank.length === 2 ? [rank[1], rank[0]] : [rank[0]];
    const medal = (r) => rank.indexOf(r) + 1;
    const cards = order.map((r) => {
      const m = medal(r);
      return __t('<div class="podium p{0}">\n        {1}\n        {2}\n        <span class="rank">{3}등</span>\n        {4}\n        <b>{5}</b>\n        <span class="role-small">{6}</span>\n        <div class="bar bar-sm"><i style="width:{7}%"></i></div>\n        <span class="timing">타이밍 {8}%</span>\n        {9}\n      </div>', m, m === 1 ? `<img class="trophy" src="${IMG("ic-trophy")}" alt="">` : "", UI.av(r.p, "lg"), m, m === 1 ? `<span class="best">BEST VOICE</span>` : "", UI.esc(r.p.name), (P.quick ? [P.clip.lines[P.clip.lines.length - 1].role] : Party.rolesOf(r.i)).map((id) => UI.esc(Party.role(id).name)).join(" · "), r.timing, r.timing, P.mode === "solo" ? "" : __t('<span class="votes">{0}표</span>', r.votes));
    }).join("");
    UI.show("curtain", __t('\n      {0}\n      <div class="body">\n        {1}\n        <h2 class="best-title">{2}<span>BEST VOICE</span></h2>\n        <div class="podiums n{3}">{4}</div>\n        {5}\n        <button class="save-chip" data-act="save">{6}<span>결과 영상 저장</span>{7}</button>\n      </div>\n      <footer class="foot">\n        <button class="btn btn-gold" data-act="again">{8}<span>다시 보기</span></button>\n        {9}\n      </footer>', UI.plaque(__t('커튼콜')), UI.marquee(`<img class="scene" src="${IMG(P.clip.cuts[P.clip.cuts.length - 1].img)}" alt="">
          <div class="scene-hud"><span class="chip">${UI.esc(P.clip.title)}</span><span class="speaker">${UI.av(rank[0].p, "sm")}<b>${UI.esc(rank[0].p.name)}</b></span></div>`, "sm"), UI.icon("trophy"), order.length, cards, P.dub ? __t('<button class="chip chip-btn chip-soft dub-drop" data-act="drop">지우기</button>')
          /* 스타터 입구 — 첫 시사를 끝낸 이 자리가 «득 본 직후»다. 다음 클립은 홈을 안 거쳐 홈 입구만으론 거의 아무도 못 봤다(GA 12-10~12-13 iap_view 2명/255) */
          : P.mode === "room" ? "" : Screens.starterEntry("curtain"), UI.icon("share"), Shop.premium() ? "" : __t('<span class="chip">{0}워터마크 없이</span>', UI.icon("ad")), UI.icon("play"), P.mode !== "room" ? `<button class="btn btn-blue" data-act="next">${UI.icon("next")}<span>${P.dub ? __t('홈') : __t('다음 클립')}</span></button>`
          : Net.me === 0 ? __t('<button class="btn btn-blue" data-act="again2">{0}<span>방으로</span></button>', UI.icon("next"))
          : __t('<span class="score-chip wait-chip">방장이 다음 판을 열어요</span>')), {
      edit: () => Screens.booth(0,0),
      again: () => Screens.premiere(0, true),
      next: () => Game.nextClip(),
      save: () => Screens.save(),
      starter: () => Screens.shop(() => Screens.curtain(), "curtain"),
      /* 지우기 — 한 번 더 눌러야 지운다(되돌릴 수 없다) */
      drop: async (el) => { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = __t('정말 지우기'); return; } await Dubs.remove(P.dub.id); Dubs.back(); },
      again2: () => Net.act("again").catch(() => {}),
    });
    if (P.auto && !P.dub) {
      const edit = document.createElement("button");
      edit.className = "btn btn-blue";
      edit.dataset.act = "edit";
      edit.textContent = __t('목소리 바꾸기');
      const root = UI.root();
      root.classList.add("quick-result");
      root.querySelector(".plaque-title").textContent = __t('내 더빙 완성!');
      const caption = document.createElement("div");
      caption.className = "sub-line gm-card";
      caption.textContent = P.clip.lines[P.clip.lines.length - 1].text;
      root.querySelector(".best-title").replaceWith(caption);
      root.querySelector(".podiums").replaceWith(edit);
    }
    Screens.curtainAttend(UI.root());   // 출석 띠(daily.js) — 오늘 몫·내일 몫
    /* 복귀 알림 — 이 판을 «내 기록»으로 남기고, 첫 시사를 끝낸 이 자리에서 허락을 한 번 묻는다(notify.js) */
    if (!P.dub && typeof NOTIFY !== "undefined" && NOTIFY) { NOTIFY.remember(); const here = UI.token(); setTimeout(() => { if (UI.token() === here) NOTIFY.ask("show_done"); }, 1200); }
  },
});
