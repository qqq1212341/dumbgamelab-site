"use strict";
/* 더빙 파티 — 오늘의 무대: 오늘의 대사(하루 한 판) · 7일 출석 · 하루 할 일 3칸. 보상은 전부 젬(Shop.earn).
 * 날짜 = 기기 «현지» 날짜. ★ 시계를 되돌려도 하루가 다시 시작되지 않는다 — 본 날짜 중 가장 늦은 날(state.daily.day)보다 앞날로는 안 간다.
 * 첫 판(시사 1번) 전에는 열리지 않는다(Daily.on). 스스로 뜨는 창 없음 — 받을 게 있으면 홈 입구에 점만(Daily.due). */
const DAILY = {
  line: 10,                               // 오늘의 대사를 마치면
  attend: [5, 5, 10, 5, 10, 15, 30],      // 출석 — 하루 빠져도 이어진다 · 7일째 다음 날 첫 칸으로
  tasks: [
    { id: "lines", goal: 3, gems: 5, icon: "mic", name: __t('대사 3줄 녹음') },
    { id: "show", goal: 1, gems: 5, icon: "play", name: __t('시사 1번') },
    { id: "room", goal: 1, gems: 10, icon: "share", name: __t('친구 방 1판') },
  ],
};

const Daily = (() => {
  const D = () => state.daily;
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  /** 오늘로 맞춘다 — 날이 «앞으로» 바뀐 때만 할 일을 비운다. 바뀌었으면 true */
  function roll() {
    const now = ymd(new Date()), d = D();
    if (d.day && now <= d.day) return false;
    d.day = now;
    d.n = {};
    d.paid = {};
    saveState();
    return true;
  }

  /** 오늘의 대사 — 날짜로 정한다. 누구나 할 수 있는 편(무료 팩·체험 편)에서만 · 이웃한 날은 다른 대사 */
  function pickFor(day) {
    const open = PACKS.flatMap((p) => (p.free ? p.clips : [Shop.trial(p)]));
    const pool = CLIPS.filter((c) => open.includes(c.id)).flatMap((clip) => clip.lines.map((line) => ({ clip, line })));
    const [y, m, dd] = day.split("-").map(Number);
    const n = pool.length;
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    let step = Math.floor(n * 0.62) || 1;
    while (gcd(step, n) !== 1) step++;
    return pool[((Date.UTC(y, m - 1, dd) / 864e5) * step) % n];
  }
  function line() { roll(); return pickFor(D().day); }

  const lineDone = () => { roll(); return D().lineDay === D().day; };
  const attendDone = () => { roll(); return D().attendDay === D().day; };
  const task = (id) => DAILY.tasks.find((t) => t.id === id);
  const count = (id) => Math.min(task(id).goal, D().n[id] || 0);
  const full = (id) => count(id) >= task(id).goal;
  const paid = (id) => !!D().paid[id];

  function bump(id) { roll(); D().n[id] = (D().n[id] || 0) + 1; saveState(); }

  function pay(n, src) { Shop.earn(n, src); Shop.track("daily_claim", { src, n }); return n; }

  /** 출석 — 오늘 한 번. 받은 젬(못 받으면 0) */
  function claimAttend() {
    if (!on() || attendDone()) return 0;
    const n = DAILY.attend[D().attendN % DAILY.attend.length];
    D().attendDay = D().day;
    D().attendN++;
    return pay(n, "attend");
  }
  function claimTask(id) {
    roll();
    if (!on() || !full(id) || paid(id)) return 0;
    D().paid[id] = 1;
    return pay(task(id).gems, "task_" + id);
  }
  /** 오늘의 대사를 마쳤다 — day = 시작한 날(자정을 넘겨도 그날 몫으로 한 번) */
  function finishLine(day, score) {
    if (D().lineDay && day <= D().lineDay) return 0;
    D().lineDay = day;
    D().lineScore = score;
    Shop.track("daily_line", { score });
    return pay(DAILY.line, "daily_line");
  }

  /** 출석 칸 7개에서 이번 줄에 찍힌 수(오늘 7번째를 받았으면 7) */
  function stamps() { const k = D().attendN % DAILY.attend.length; return k === 0 && D().attendN && attendDone() ? DAILY.attend.length : k; }

  const on = () => state.plays >= 1;
  /** 받을 게 있나 = 홈 입구 알림 점 */
  function due() { roll(); return on() && (!attendDone() || DAILY.tasks.some((t) => full(t.id) && !paid(t.id))); }

  /* 앱을 켜 둔 채 날이 바뀌었다 — 돌아왔을 때 홈·오늘 화면이면 다시 그린다 */
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || !on() || !roll()) return;
    const s = UI.root().dataset.screen;
    if (s === "home" || s === "daily") s === "home" ? Hub.back() : Screens.daily();
  });

  return { roll, pickFor, line, lineDone, attendDone, count, full, paid, bump, claimAttend, claimTask, finishLine, stamps, on, due, day: () => D().day, score: () => D().lineScore };
})();

Object.assign(Screens, {
  /** 홈 입구 — 첫 판을 끝낸 사람에게만 */
  dailyEntry() {
    if (!Daily.on()) return "";
    const { line } = Daily.line();
    const done = (Daily.lineDone() ? 1 : 0) + (Daily.attendDone() ? 1 : 0) + DAILY.tasks.filter((t) => Daily.paid(t.id)).length;
    return __t('<button class="daily-entry" data-act="daily">\n      <span class="daily-ic"><img src="{0}" alt="">{1}</span>\n      <span class="daily-txt"><b>오늘의 대사</b><span>{2}</span></span>\n      {3}\n    </button>', IMG("ic-day"), Daily.due() ? __t('<i class="dot" aria-label="받을 것 있음"></i>') : "", UI.esc(line.text), done ? `<span class="chip">${done}/${DAILY.tasks.length + 2}</span>` : "");
  },

  daily() {
    const { clip, line } = Daily.line();
    const role = clip.roles.find((r) => r.id === line.role);
    const done = Daily.lineDone();
    const st = Daily.stamps(), att = Daily.attendDone();
    const days = DAILY.attend.map((g, i) => {
      const got = i < st, now = i === st && !att;
      return __t('<{0} class="day-cell {1}">\n        <b>{2}일</b><img src="{3}" alt="{4}"><span>+{5}</span></{6}>', now ? `button data-act="attend"` : "span", got ? "got" : now ? "now" : "", i + 1, IMG(got ? "ic-stamp" : "ic-gem"), got ? __t('받음') : "", g, now ? "button" : "span");
    }).join("");
    const tasks = DAILY.tasks.map((t) => {
      const n = Daily.count(t.id), paid = Daily.paid(t.id);
      return `<div class="task-row">
        ${UI.icon(t.icon)}<div class="task-txt"><b>${t.name}</b><div class="bar bar-sm"><i style="width:${Math.round((n / t.goal) * 100)}%"></i></div></div>
        <span class="task-n">${n}/${t.goal}</span>
        ${paid ? __t('<img class="task-stamp" src="{0}" alt="받음">', IMG("ic-stamp")) : `<button class="btn btn-gold btn-sm" data-act="task" data-id="${t.id}" ${Daily.full(t.id) ? "" : 'aria-disabled="true"'}>${UI.icon("gem")}<span>${t.gems}</span></button>`}
      </div>`;
    }).join("");
    UI.show("daily", __t('\n      {0}\n      <div class="body scroll">\n        <section class="today-card">\n          <span class="pack-cover"><img src="{1}" alt=""></span>\n          <div class="today-txt"><b>오늘의 대사</b><span class="today-line">{2}</span><span class="chips"><span class="chip">{3}</span></span></div>\n          {4}\n        </section>\n        <section class="set-card"><h2 class="set-h">출석</h2><div class="day-row">{5}</div></section>\n        <section class="set-card"><h2 class="set-h">하루 할 일</h2>{6}</section>\n        {7}\n        {8}\n      </div>\n      <footer class="foot"><button class="btn btn-ghost" data-act="back">홈</button></footer>', UI.topbar(__t('오늘의 무대')), IMG(Scene.cutAt(clip, line.start)), UI.esc(line.text), UI.esc(role.name), done ? __t('<span class="score-chip">타이밍 <b>{0}%</b></span>', Daily.score()) : __t('<button class="btn btn-gold btn-sm" data-act="line">{0}<span>녹음</span></button>', UI.icon("mic")), days, tasks, goals(), Dubs.row(3)), {
      back: () => Hub.back(),
      line: () => Game.dailyLine(),
      dub: (el) => Dubs.play(+el.dataset.id, "daily"),
      attend: () => { const n = Daily.claimAttend(); claim(n); if (n && NOTIFY) NOTIFY.ask("attend"); },
      task: (el) => claim(Daily.claimTask(el.dataset.id)),
      shop: () => Screens.shop(() => Screens.daily(), "chip"),
      settings: () => Screens.settings(() => Screens.daily()),
    });
    /** 내 기록 = 다음 목표까지(아직 없는 기록은 칸을 안 세운다) */
    function goals() {
      const G = [[__t('녹음한 대사'), state.lines, [10, 30, 100, 300, 1000], ""], [__t('시사'), state.plays, [5, 10, 30, 100, 300], ""], [__t('최고 타이밍'), state.bestTiming, [50, 70, 80, 90, 100], "%"]];
      const tiles = G.filter((g) => g[1] > 0).map(([name, v, steps, unit]) => {
        const to = steps.find((x) => x > v);
        return `<div class="stat"><b>${v}${unit}</b><span>${name}</span>${to ? __t('<div class="bar bar-sm"><i style="width:{0}%"></i></div><span>다음 {1}{2}</span>', Math.round((v / to) * 100), to, unit) : ""}</div>`;
      });
      return tiles.length ? `<div class="goal-row">${tiles.join("")}</div>` : "";
    }
    function claim(n) { if (n) UI.toast(__t('젬 +{0}', n)); Screens.daily(); }
  },

  /** 오늘의 대사 결과 — 타이밍 점수 한 장 */
  dailyDone(gems) {
    const { clip } = P, line = Party.linesOf(0)[0], tk = P.takes[0][line.id];
    UI.show("daily-done", __t('\n      {0}\n      <div class="body center">\n        {1}\n        <div class="today-line">{2}</div>\n        <div class="daily-score"><span>타이밍</span><b>{3}%</b></div>\n        {4}\n      </div>\n      <footer class="foot"><button class="btn btn-blue" data-act="again">{5}<span>다시 듣기</span></button><button class="btn btn-gold" data-act="ok">확인</button></footer>', UI.plaque(__t('오늘의 대사')), UI.marquee(`<img class="scene" id="sceneImg" src="${IMG(Scene.cutAt(clip, line.start))}" alt="">`, "sm"), UI.esc(line.text), Math.round(tk.score * 100), gems ? `<span class="gem-chip big">${UI.icon("gem")}<b>+${gems}</b></span>` : "", UI.icon("play")), {
      again: () => Scene.play(clip, Math.max(0, line.start - CONFIG.preRoll), Math.min(clip.dur, line.end + CONFIG.postRoll), {
        img: document.getElementById("sceneImg"), sounds: [{ buffer: tk.buffer, t: tk.recAt - CONFIG.latency }],
      }),
      ok: () => Screens.daily(),
    });
  },
});

Object.assign(Game, {
  /** 오늘의 대사 — 혼자 한 줄. 판(시사·커튼콜·광고)을 거치지 않는다 */
  dailyLine() {
    if (Daily.lineDone()) { Screens.daily(); return; }
    const { clip, line } = Daily.line();
    Party.create("solo");
    P.daily = { lineId: line.id, day: Daily.day() };
    Game.pickClip(clip);
  },
});

/* 커튼콜 출석 띠 — 판을 끝낸 «득 본 직후»에 오늘 출석을 그 자리에서 받고 내일 몫을 본다.
 * 예전 입구는 홈 점 하나뿐이라 첫 시사 478명 중 83명만 받았다(GA 12-10~17 daily_claim). 스스로 뜨는 창이 아니라 화면 안 띠다. */
Object.assign(Screens, {
  curtainAttend(root) {
    try {
      if (P && !P.dub && Links.installSlot(root, P.mode === "room" ? "room" : "result")) return;   // 웹 손님 = 이 자리에 스토어 단추
      if (!Daily.on() || !P || P.dub || P.mode === "room" || !root) return;
      const foot = root.querySelector(".foot");
      if (!foot || Screens.tomorrowCard(root)) return;   // 잠긴 장면이 남았으면 «내일의 장면»이 이 자리를 쓴다
      const el = document.createElement("button");
      el.className = "daily-entry curtain-attend";
      const draw = () => {
        const att = Daily.attendDone(), st = Daily.stamps(), L = DAILY.attend.length;
        const today = DAILY.attend[Daily.stamps() % L], tomorrow = DAILY.attend[(att ? st : st + 1) % L];
        el.dataset.state = att ? "done" : "ready";
        el.innerHTML = `<span class="daily-ic"><img src="${IMG("ic-day")}" alt="">${att ? "" : '<i class="dot"></i>'}</span>`
          + `<span class="daily-txt"><b>${att ? __t('내일 출석 +{0}', tomorrow) : __t('출석 {0}일째', Math.min(st + 1, L))}</b><span>${att ? __t('내일 오늘의 대사가 새로 나와요') : __t('판을 끝냈어요. 오늘 몫 받기')}</span></span>`
          + (att ? `<span class="chip">${Math.min(st, L)}/${L}</span>` : `<span class="btn btn-gold btn-sm">${UI.icon("gem")}<span>+${today}</span></span>`);
      };
      el.addEventListener("click", () => {
        if (Daily.attendDone()) { Screens.daily(); return; }
        const n = Daily.claimAttend();
        if (n) Shop.track("attend_curtain", { n, plays: state.plays });
        if (n) UI.toast(__t('젬 +{0}', n));
        draw();
      });
      draw();
      foot.parentNode.insertBefore(el, foot);
    } catch (e) { /* 띠가 없어도 커튼콜은 돈다 */ }
  },
});
