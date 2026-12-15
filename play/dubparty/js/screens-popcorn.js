"use strict";
/* 더빙 파티 — 대기실 미니게임 «팝콘 잡기». 10초 동안 3×3 칸에 튀어나오는 팝콘을 탭해 잡는다.
 * 칸은 격자(absolute 없음) · 시계는 DGL_PAUSE 를 거친다(앱을 내리면 멈춘다) · 최고 기록은 세이브(state.popBest). */
const POPCORN = { secs: 10, cells: 9, life: [0.7, 1.1], every: [0.35, 0.6] };

Object.assign(Screens, {
  popcorn() {
    const cells = Array.from({ length: POPCORN.cells }, (_, k) => __t('<button class="pop-cell" data-act="hit" data-k="{0}" aria-label="칸 {1}"><img class="pop-img" src="{2}" alt=""></button>', k, k + 1, IMG("popcorn"))).join("");
    UI.show("popcorn", __t('\n      {0}\n      {1}\n      <div class="body">\n        <div class="pop-hud">\n          <span class="pop-score"><img class="pop-hud-art" src="{2}" alt=""><b id="popScore">0</b></span>\n          <span class="pop-time">{3}<div class="bar"><i id="popTime" style="width:100%"></i></div></span>\n        </div>\n        <div class="pop-grid" id="popGrid">{4}</div>\n        <div class="pop-end" id="popEnd" hidden></div>\n      </div>\n      <footer class="foot"><button class="btn btn-ghost" data-act="back">대기실로</button></footer>', UI.plaque(__t('팝콘 잡기')), UI.steps(2), IMG("bucket"), UI.icon("clock"), cells), {
      hit: (el) => {
        if (!el.classList.contains("up") || !run) return;
        el.classList.remove("up");
        el.classList.add("got");
        live[+el.dataset.k] = 0;
        score++;
        document.getElementById("popScore").textContent = score;
        setTimeout(() => el.classList.remove("got"), 220);
      },
      back: () => { run = false; Screens.greenroom(); },
      again: () => Screens.popcorn(),
    });
    const here = UI.token();
    const grid = document.getElementById("popGrid");
    const btns = [...grid.children];
    const live = new Array(POPCORN.cells).fill(0);   // 칸마다 남은 초(0 = 비었음)
    const rnd = ([a, b]) => a + Math.random() * (b - a);
    let score = 0, t = 0, next = 0.3, last = performance.now(), run = true;
    const tick = (now) => {
      if (!run || UI.token() !== here) return;
      const raw = (now - last) / 1000;
      last = now;
      const dt = window.DGL_PAUSE ? DGL_PAUSE.step(raw, 0.1) : Math.min(raw, 0.1);
      t += dt;
      for (let k = 0; k < live.length; k++) {
        if (live[k] > 0 && (live[k] -= dt) <= 0) { live[k] = 0; btns[k].classList.remove("up"); }
      }
      if ((next -= dt) <= 0) {
        next = rnd(POPCORN.every);
        const empty = live.map((v, k) => (v > 0 ? -1 : k)).filter((k) => k >= 0);
        if (empty.length) {
          const k = empty[Math.floor(Math.random() * empty.length)];
          live[k] = rnd(POPCORN.life);
          btns[k].classList.add("up");
        }
      }
      document.getElementById("popTime").style.width = `${Math.max(0, 100 - (t / POPCORN.secs) * 100)}%`;
      if (t >= POPCORN.secs) return finish();
      requestAnimationFrame(tick);
    };
    function finish() {
      run = false;
      btns.forEach((b) => b.classList.remove("up"));
      const best = score > state.popBest;
      if (best) { state.popBest = score; saveState(); }
      const end = document.getElementById("popEnd");
      end.innerHTML = __t('<b>{0}개</b><span>{1}</span><button class="btn btn-gold btn-sm" data-act="again">{2}<span>한 판 더</span></button>', score, best ? __t('최고 기록!') : __t('최고 {0}개', state.popBest), UI.icon("retry"));
      end.hidden = false;
      grid.classList.add("done");
    }
    requestAnimationFrame(tick);
  },
});
