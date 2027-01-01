"use strict";
/* 더빙 파티 — 한 줄 더빙 결과. 커튼콜 틀(screens-show.js curtain)을 그린 뒤 이 화면으로 바꾼다.
 * 위에서부터: 내 대사가 되풀이되는 장면(누르면 내 목소리) → 연기 이름 카드 + 도감 칸 → 목소리 바꾸기·보내기 → 다음 장면(앞 배우가 던지는 말까지만 보여 준다). */
Object.assign(Screens, {
  /** 첫 원음이 늦으면 같은 장면의 질문을 먼저 보여 준다. 이때는 마이크를 열지 않는다. */
  quickLoad(clip, failed) {
    const ask = clip.lines[clip.lines.length - 2];
    UI.show("quick-load", `
      ${UI.plaque(__t(clip.title))}
      <div class="body center">
        ${UI.marquee(`<img class="scene" src="${IMG(Scene.cutAt(clip, ask.start))}" alt="">`)}
        <div class="sub-line gm-card">${UI.esc(__t(ask.text))}</div>
        <span class="gm-out" role="status">${failed ? __t('원음을 불러오지 못했어요') : __t('잠시만요')}</span>
      </div>
      <footer class="foot">
        <button class="btn btn-ghost" data-act="back">${__t('뒤로')}</button>
        ${failed ? `<button class="btn btn-gold" data-act="retry">${__t('다시 시도')}</button>` : ""}
      </footer>`, {
      back: Game.home,
      retry: () => Game.quick(clip, true),
    });
  },

  nextStatus(clip, failed) {
    const button = UI.root().querySelector('[data-act="next"]');
    if (!button) return;
    button.setAttribute("aria-busy", String(!failed));
    button.setAttribute("aria-disabled", String(!failed));
    const label = button.querySelector(".next-go span") || button.querySelector("span") || button;
    label.textContent = failed ? __t('다시 시도') : __t('잠시만요');
    const quote = button.querySelector(".next-txt b");
    if (quote) quote.textContent = failed ? __t('원음을 불러오지 못했어요') : __t(clip.lines[clip.lines.length - 2].text);
    else if (failed) UI.toast(__t('원음을 불러오지 못했어요'), 2400);
  },

  quickResult() {
    const root = UI.root(), clip = P.clip, line = clip.lines[clip.lines.length - 1], tk = Party.take(line, 0);
    const here = UI.token(), $ = (s) => root.querySelector(s);
    const first = state.plays === 1 && P.mode === "solo";   // 첫 세션 첫 공연 — 점수를 크게, 단추를 덜
    root.classList.add("quick-result");
    $(".plaque-title").textContent = __t('내 더빙 완성!');

    /* 되풀이 장면 — 소리 없이 입만 맞춰 돈다 · 누르면 내 목소리로 한 번 */
    const scene = $(".marquee .scene");
    const loop = (loud) => {
      if (UI.token() !== here) return;
      const from = Math.max(0, Math.min(line.start, tk && tk.span ? takeSpan(tk).on : line.start) - 0.2);
      Scene.play(Scene.only(clip, line, from), from, Math.min(clip.dur, line.end + 0.5), {
        img: scene, mute: !loud, sounds: tk && tk.buffer ? [{ buffer: tk.buffer, t: tk.recAt - CONFIG.latency }] : [],
        onEnd: () => loop(false),
        onAbort: () => {},   // 앱 밖 — 돌아와 누르면 다시 돈다
      });
    };
    const box = scene.parentElement;
    box.classList.add("tap-play");
    box.setAttribute("role", "button");
    box.setAttribute("aria-label", __t('다시 듣기'));
    box.insertAdjacentHTML("beforeend", `<span class="tap-ic">${UI.icon("speaker")}</span>`);
    box.addEventListener("click", (e) => { if (!e.target.closest("[data-act]")) loop(true); });
    loop(false);
    Screens._loop = loop;   // 예고편(guest.js)이 끝나면 되돌린다

    /* 연기 이름 — 판마다 한 번만 센다(다시 보기로 돌아와도 같은 이름) */
    const card = document.createElement("div");
    card.className = first ? "act-card gm-card act-first" : "act-card gm-card";
    const paint = (a) => {
      card.classList.toggle("fresh", a.fresh);
      card.innerHTML = `<span class="act-say">“${UI.esc(__t(line.text))}”</span>
        <b class="act-name">${UI.esc(a.name)}</b>
        <span class="act-count">
          <span class="act-dots" aria-label="${a.have}/${a.total}">${Acting.LIST.map((x) => `<i class="${state.acts[x.id] ? "on" : ""}${x.id === a.id ? " now" : ""}"></i>`).join("")}</span>
          ${a.fresh ? `<b>NEW</b>` : ""}
        </span>`;
      if (tk && tk.beat && tk.beat.score) beat(tk.beat, a.fresh || tk.beat.live);
    };
    /* 박자 막대 — 1초 동안 차오른다. 트로피 = 이 장면의 지난 최고(넘어야 할 자리) · 넘으면 NEW. 박자가 0 이면(말이 없거나 크게 어긋남) 안 보인다 */
    const beat = ({ score, prev }, live) => {
      const row = document.createElement("span"), record = prev > 0 && score > prev;
      row.className = "act-beat";
      row.innerHTML = `${UI.icon("clock")}<span class="act-bar"><i></i>${prev ? `<img src="${IMG("ic-trophy")}" alt="" style="left:${prev}%">` : ""}</span><b>${score}%</b>${record ? `<em>NEW</em>` : ""}`;
      card.querySelector(".act-name").after(row);
      const fill = row.querySelector("i"), num = row.querySelector("b"), t0 = performance.now(), dur = live ? (first ? 1400 : 1000) : 0;
      row.classList.toggle("done", !dur);
      const step = (now) => {
        if (UI.token() !== here || !row.isConnected) return;
        const k = dur ? Math.min(1, (now - t0) / dur) : 1, v = Math.round(score * (1 - (1 - k) ** 3));
        fill.style.width = `${v}%`; num.textContent = `${v}%`;
        if (k < 1) requestAnimationFrame(step); else row.classList.add("done");
      };
      step(t0);
    };
    $(".best-title").replaceWith(card);
    if (tk && tk.act) paint({ ...tk.act, fresh: false });
    else cueOf(clip, line).then((cue) => {
      if (UI.token() !== here) return;
      const a = Acting.collect(Acting.read(tk, cue));
      if (tk) {
        const score = tk.span ? Math.round((tk.score || 0) * 100) : 0, prev = state.tops[clip.id] || 0;
        tk.act = a;
        tk.beat = { score, prev, live: true };
        if (score > prev) { state.tops[clip.id] = score; saveState(); }
      }
      paint(a);
      if (tk) tk.beat.live = false;
      funnelTrack("act_name", { act: a.id, fresh: a.fresh ? 1 : 0, have: a.have, clip: clip.id });
    });

    /* 친구에게 넘기기 + 보내기 한 줄 — 금색은 보내기 하나. 목소리 바꾸기는 목소리가 나는 장면 위 작은 단추 */
    const tools = document.createElement("div");
    tools.className = "result-tools";
    box.querySelector(".scene-hud .speaker").outerHTML = `<button class="chip chip-btn chip-soft voice-chip" data-act="edit">${UI.icon("mic")}<span>${__t('목소리 바꾸기')}</span></button>`;
    $(".podiums").replaceWith(tools);
    tools.append($(".btn-send"));
    Dare.button(tools, clip, tk);   // 혼자 한 판 뒤 친구에게 넘기는 길(dare.js)

    /* 다음 장면 — 상대가 던지는 말까지만. 내 대답은 녹음실에서 처음 본다 */
    const up = Game.nextQuickClip(clip), foot = $(".foot");
    if (!up) return;
    const ask = up.lines[up.lines.length - 2];
    foot.innerHTML = `<button class="next-card" data-act="next">
      <span class="next-art"><img src="${IMG(Scene.cutAt(up, ask.start))}" alt=""></span>
      <span class="next-txt">
        <span class="next-go"><span>${__t('대답하기')}</span>${UI.icon("next")}</span>
        <b>${UI.esc(__t(ask.text))}</b>
      </span></button>`;
    foot.classList.add("foot-next");
    /* 첫 결과는 금색이 «대답하기» — 첫날 공연을 한 번만 하고 끝낸 사람이 45%였다(PostHog 12-25~31). 보내기는 파랑으로 한 단 내린다 */
    if (first) {
      foot.classList.add("foot-first");
      const send = tools.querySelector(".btn-send");
      if (send) send.classList.replace("btn-gold", "btn-blue");
    }
  },
});
