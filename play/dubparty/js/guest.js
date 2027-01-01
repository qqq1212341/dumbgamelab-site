"use strict";
/* 더빙 파티 — 내일의 장면. 첫 시사를 끝내면 잠긴 장면 하나를 «내일 무료 개봉»으로 약속하고, 다음에 온 날 그 장면이 열린다.
 * 까닭: 끝까지 들은 480명 중 출석 +5젬을 받은 사람이 49명뿐이었다(PostHog 12-20~24) — 내일 볼 것이 장면으로 보이게 한다.
 * 약속은 안 깬다: 며칠 뒤에 와도 열려 있고, 다음 약속 장면이 열릴 때까지 남는다. 날짜는 Daily.day()(시계를 되돌려도 안 뒤로 간다). */
const Guest = (() => {
  const G = () => state.guest || (state.guest = { open: "", next: "", day: "", n: 0, seen: "" });
  const find = (id) => CLIPS.find((c) => c.id === id) || null;
  const locked = (id) => { const c = find(id), p = c && Shop.packOf(c); return !!c && !Shop.open(p) && Shop.trial(p) !== id; };

  /** 약속할 수 있는 장면 — 잠긴 팩을 하나씩 번갈아 */
  function pool() {
    const packs = PACKS.filter((p) => !Shop.open(p)).map((p) => p.clips.filter((id) => id !== Shop.trial(p) && find(id)));
    const out = [];
    for (let i = 0; packs.some((a) => a[i]); i++) for (const a of packs) if (a[i]) out.push(a[i]);
    return out;
  }
  function roll() {
    Daily.roll();
    const g = G();
    if (!g.next || Daily.day() <= g.day) return;
    g.open = g.next; g.next = ""; g.seen = "";
    saveState();
  }
  /** 지금 무료로 열린 장면 */
  function open() { roll(); return find(G().open); }
  /** 아직 안 해 본 열린 장면 = 홈 첫 장면 */
  function fresh() { const c = open(); return c && G().seen !== c.id ? c : null; }
  /** 내일 열릴 장면을 정한다(이미 정했으면 그대로) — 잠긴 장면이 없으면 null */
  function promise() {
    roll();
    const g = G();
    if (!g.next || !locked(g.next)) {
      const list = pool().filter((id) => id !== g.open);
      if (!list.length) { g.next = ""; return null; }
      g.next = list[g.n % list.length];
      g.n++;
      g.day = Daily.day();
      saveState();
    }
    return find(g.next);
  }
  function played(clip) { const c = open(); if (c && clip && c.id === clip.id && G().seen !== c.id) { G().seen = c.id; saveState(); Shop.track("guest_play", { clip: c.id }); } }
  /** 알림 글감 — 내일이면 열려 있을 장면 제목 */
  const due = () => { roll(); const c = find(G().next) || fresh(); return c ? c.title : ""; };
  return { open, fresh, promise, played, due };
})();

Object.assign(Screens, {
  /** 결과 화면 띠 — 내일 열리는 장면. 누르면 예고편(마지막 대사 앞에서 끊는다). 오늘 출석은 여기서 저절로 받는다 */
  tomorrowCard(root) {
    const clip = Guest.promise(), foot = root.querySelector(".foot");
    if (!clip || !foot) return false;
    const got = Daily.claimAttend();
    if (got) Shop.track("attend_curtain", { n: got, plays: state.plays });
    Shop.track("guest_promise", { clip: clip.id, plays: state.plays });
    const last = clip.lines[clip.lines.length - 1], ask = clip.lines[clip.lines.length - 2];
    const el = document.createElement("button");
    el.className = "tomorrow";
    el.innerHTML = `<span class="tomorrow-art"><img src="${IMG(clip.cuts[0].img)}" alt=""><i>${UI.icon("play")}</i></span>`
      + `<span class="tomorrow-txt"><small>${__t('내일 무료 개봉')}</small><b>${UI.esc(__t(clip.title))}</b></span>`
      + (got ? `<span class="tomorrow-gem"><small>${__t('출석')}</small><span>${UI.icon("gem")}+${got}</span></span>` : "");
    const here = UI.token(), img = root.querySelector(".marquee .scene"), chip = root.querySelector(".scene-hud .chip"), who = root.querySelector(".scene-hud .speaker, .scene-hud .voice-chip");
    let active = null, timer = 0;
    // 내 더빙을 다시 들으면 예고편이 아직 로딩 중이어도 제목과 조작을 함께 되돌린다.
    const restore = () => {
      active = null;
      clearTimeout(timer);
      el.classList.remove("on");
      const tag = root.querySelector(".once-more"); if (tag) tag.remove();
      chip.textContent = __t(P.clip.title); who.hidden = false;
    };
    if (Screens._loop) img.parentElement.addEventListener("click", () => { if (active) restore(); }, true);
    const end = () => {
      if (UI.token() !== here || !active) return;
      restore();
      if (Screens._loop) Screens._loop(false);
      else { Scene.stop(); Scene.paint(img, P.clip, P.clip.dur); }
    };
    el.addEventListener("click", async () => {
      if (active) return end();
      const attempt = active = {};
      el.classList.add("on");
      Shop.track("guest_trailer", { clip: clip.id });
      const sounds = (await Promise.all(clip.lines.filter((l) => l !== last).map(async (l) => ({ t: l.start, buffer: await AudioKit.loadGuide(clip.id, l.id) })))).filter((s) => s.buffer);
      if (UI.token() !== here || active !== attempt) return;
      chip.textContent = __t(clip.title); who.hidden = true;
      Scene.play(clip, 0, Math.max(ask.end, last.start - 0.05), {
        img, sounds, onAbort: end,
        onEnd: () => {
          const tag = document.createElement("b");
          tag.className = "once-more";
          tag.textContent = __t('내일 이어서!');
          img.parentElement.append(tag);
          /* 내일 장면을 끝까지 본 사람 = 알림 허락을 물을 자리(둘째 결과까지 안 간 사람은 한 번도 안 물었다) */
          timer = setTimeout(() => { end(); if (UI.token() === here && typeof NOTIFY !== "undefined" && NOTIFY) NOTIFY.ask("guest_trailer"); }, 1900);
        },
      });
    });
    foot.parentNode.insertBefore(el, foot);
    return true;
  },

  /** 첫 결과 뒤 한 번 — 어떤 길로 시작한 장면이든 7초 뒤 다음 장면 한 줄로 이어진다.
   * 멈추는 건 «그만»이나 다른 단추를 실제로 눌렀을 때뿐(빈 곳 터치·스크롤은 아니다). 앱을 내리면 돌아왔을 때 처음부터 다시 센다 */
  autoNext() {
    const foot = UI.root().querySelector(".foot"), card = foot && foot.querySelector('[data-act="next"]');
    if (!card || P.dub || P.chained || P.mode !== "solo" || state.plays !== 1) return;
    P.chained = true;
    const here = UI.token(), doc = document, from = P.auto ? "auto" : P.quick ? "quick" : "full";
    const stop = doc.createElement("button");
    stop.className = "next-stop";
    stop.textContent = __t('그만');
    foot.append(stop);
    foot.classList.add("chaining");
    let timer = 0;
    const arm = () => {
      clearTimeout(timer);
      const active = !doc.hidden && !(window.DGL_PAUSE && DGL_PAUSE.paused());
      card.classList.toggle("filling", active);
      if (active) timer = setTimeout(() => { off(); if (UI.token() === here) { Shop.track("auto_next", { from }); Game.nextClip(true); } }, 7000);
    };
    const unsubscribe = window.DGL_PAUSE && DGL_PAUSE.on(arm);
    const off = () => {
      if (unsubscribe) unsubscribe();
      clearTimeout(timer);
      card.classList.remove("filling"); foot.classList.remove("chaining"); stop.remove();
      doc.removeEventListener("click", press, true); doc.removeEventListener("visibilitychange", arm);
    };
    const press = (e) => { if (e.target.closest('button, a, [role="button"]')) off(); };
    doc.addEventListener("click", press, true);
    doc.addEventListener("visibilitychange", arm);
    arm();
    return off;
  },
});
