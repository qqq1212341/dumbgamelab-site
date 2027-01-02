"use strict";
/* 더빙 파티 — 화면 부품. 화면은 #screen 안에 통째로 그린다(한 화면 = 머리 · 본문 · 발). 단추는 data-act 로 받는다. */
const UI = (() => {
  const root = () => document.getElementById("screen");
  let acts = {};
  let shown = 0;   // 화면 번호 — 옛 화면의 타이머가 새 화면을 건드리지 않게

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /** 게임 UI 문법(docs/UI-DIRECTION.md · src/stage-game.css)으로 옮긴 화면 — 한 회차에 한 화면씩 늘린다 */
  const GAME_UI = new Set(["relay", "adlib", "quick-load", "booth", "premiere", "curtain", "save", "home", "clips", "roles", "handoff", "greenroom", "popcorn", "vote", "room-vote", "room-wait", "shop", "settings", "pack", "daily", "daily-done", "room-menu", "room-lobby", "dare", "duel", "my-intro", "my-cut", "my-mark", "my-lines", "my-scene", "scene-menu", "scene-share"]);

  /** 화면 하나를 그린다 — handlers = { 이름: (el, ev) => … } */
  function show(name, html, handlers = {}) {
    if (acts.onLeave) acts.onLeave();
    Scene.stop();
    if (root().dataset.screen !== name && ["booth", "settings"].includes(root().dataset.screen)) AudioKit.releaseMic();
    shown++;
    acts = handlers;
    const r = root();
    r.dataset.screen = name;
    delete r.dataset.hub;
    r.classList.remove("bz-on", "quick-result");
    r.classList.toggle("gm", GAME_UI.has(name));   // 녹음 부스의 «녹음 중» 표시는 화면을 바꾸면 걷는다
    r.classList.toggle("own", !!(P && P.clip && P.clip.my));
    r.classList.toggle("tall", !!(P && P.clip && P.clip.tall));   // 손님 영상 장면 — 화면 칸이 영상을 잘라내지 않는다(stage-my.css)
    r.innerHTML = html;
    Scene.drop();
    r.scrollTop = 0;
    /* 가로로 흐르는 클립 줄 — 다시 그려도 고른 클립이 보이는 자리에 */
    const on = r.querySelector(".week-row .on");
    if (on) {
      const row = on.parentElement, a = on.getBoundingClientRect(), b = row.getBoundingClientRect();
      if (a.right > b.right || a.left < b.left) row.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
    }
    if (typeof Sound !== "undefined") Sound.onScreen(name);
    if (name === "curtain") ADS.onCurtain();
  }

  function back() {
    if (window.__DGL_MODAL_DISMISS_API && window.__DGL_MODAL_DISMISS_API.closeTop()) return;
    const screen = root().dataset.screen;
    const btn = /** @type {HTMLElement} */ (root().querySelector('[data-act="back"], [data-act="leave"]'));
    if (btn) { if (btn.getAttribute("aria-disabled") !== "true") btn.click(); return; }
    if (acts.back) return acts.back();
    if (screen === "home" || !screen) return;
    if (screen === "daily-done") return Screens.daily();
    if (P && P.mode === "room") return RoomPlay.leave();
    if (P && P.dub) return Dubs.back();
    if (screen === "handoff") return Screens.roles();
    if (screen === "greenroom") return Screens.booth(P.turn, Party.linesOf(P.turn).length - 1);
    Game.home();
  }

  function bind() {
    const cap = window.Capacitor;
    if (cap && cap.getPlatform && cap.getPlatform() === "android" && cap.Plugins && cap.Plugins.App) {
      window.__DGL_BACK_OWNED = true;
      cap.Plugins.App.addListener("backButton", back);
    }
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.repeat) back(); });
    root().addEventListener("click", (ev) => {
      if (!(ev.target instanceof Element)) return;
      const el = /** @type {HTMLElement & {disabled?: boolean}} */ (ev.target.closest("[data-act]"));
      if (!el || el.disabled) return;
      if (el.getAttribute("aria-disabled") === "true") { if (el.dataset.why === "gems") { toast(__t('젬이 모자라요')); Screens.gemChip(el.dataset.act); } return; }   // 젬이 모자란 단추는 까닭을 말한다
      if (typeof Sound !== "undefined") Sound.tap(el.dataset.act);
      const fn = acts[el.dataset.act] || common[el.dataset.act];
      if (fn) fn(el, ev);
    });
  }

  /* 어느 화면에서나 같은 뜻인 단추 — 머리 젬 칩(상점) · 톱니(설정) */
  const common = {
    shop: () => Screens.shop(),
    settings: () => Screens.settings(),
  };

  /** 홈 머리 — 왼쪽 젬 칩(누르면 상점) · 가운데 간판 · 오른쪽 톱니(설정) */
  const topbar = (title) => __t('<header class="head head-bar">\n      <button class="gem-chip" data-act="shop" aria-label="상점">{0}<b id="gemCount">{1}</b></button>\n      <div class="plaque"><img class="plaque-art" src="{2}" alt=""><h1 class="plaque-title">{3}</h1></div>\n      <button class="gear-btn" data-act="settings" aria-label="설정">{4}</button>\n    </header>', icon("gem"), state.gems ? Number(state.gems).toLocaleString("ko-KR") : __t('상점'), IMG("plaque"), esc(title), icon("gear"));

  const plaque = (title) => `<header class="head"><div class="plaque"><img class="plaque-art" src="${IMG("plaque")}" alt=""><h1 class="plaque-title">${esc(title)}</h1></div></header>`;

  /** 단계 막대 배역·녹음·대기·시사·투표 — at = 지금 칸 번호 */
  function steps(at) {
    const n = CONFIG.steps.length;
    const fill = Math.round((at / (n - 1)) * 100);
    return __t('<div class="steps" aria-label="단계 {0}/{1}">\n      <div class="steps-names">{2}</div>\n      <div class="bar steps-bar"><i style="width:{3}%"></i></div>\n    </div>', at + 1, n, CONFIG.steps.map((s, i) => `<span class="${i === at ? "on" : i < at ? "done" : ""}">${s}</span>`).join(""), fill);
  }

  const av = (p, cls = "") => `<img class="av ${cls}" src="${IMG("av-" + AVATARS[p.av].id)}" alt="${esc(p.name)}">`;
  const icon = (name, cls = "") => `<img class="ic ${cls}" src="${IMG("ic-" + name)}" alt="">`;

  /** 전구 테 화면 — inner 는 장면 그림·덮개 */
  const marquee = (inner, cls = "") => `<div class="marquee ${cls}"><div class="marquee-in">${inner}</div><img class="marquee-frame" src="${IMG("frame")}" alt=""></div>`;

  /** 배우 줄 — 한 폰 차례대로에서 누가 끝났고·누가 지금이고·누가 다음인지(참고작 녹음실 왼쪽 배우 목록) */
  function castLine(turn) {
    if (!P || P.mode !== "party") return "";   // 혼자·친구 폰(각자 녹음)엔 차례가 없다
    const items = P.players.map((p, i) => {
      const st = i < turn ? ["done", __t('끝')] : i === turn ? ["now", __t('녹음 중')] : i === turn + 1 ? ["next", __t('다음')] : ["wait", __t('대기')];
      return `<span class="cl cl-${st[0]}">${av(p, "sm")}<span class="cl-txt"><b>${esc(p.name)}</b><i>${st[1]}</i></span></span>`;
    }).join("");
    return __t('<div class="cast-line" aria-label="배우 차례">{0}</div>', items);
  }

  const fmt = (t) => {
    const s = Math.max(0, Math.floor(t));
    return `00:${String(s).padStart(2, "0")}`;
  };

  /** ms = 떠 있는 시간(0 = 돌려준 함수를 부를 때까지) */
  function toast(text, ms = 1400) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = text;
    document.getElementById("toasts").appendChild(el);
    if (ms !== 1400) el.style.animation = ms ? `toast ${ms}ms ease-out forwards` : "none";
    if (ms) setTimeout(() => el.remove(), ms);
    return () => el.remove();
  }

  /** 마이크가 안 켜질 때 — 까닭마다 다른 말을 카드로 세워 둔다(1.4초 글은 못 읽고 지나갔다). at 앞에 놓고 다음 화면에서 사라진다 */
  function micHelp(e, at) {
    const name = String((e && e.name) || "");
    const app = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
    const [head, how] = /NotAllowed|Permission|Security/i.test(name)
      ? [__t('마이크가 꺼져 있어요'), app ? __t('폰 설정에서 더빙 파티의 마이크를 켜고 다시 눌러 주세요') : __t('주소창 옆 설정에서 마이크를 켜고 다시 눌러 주세요')]
      : /NotReadable|Abort/i.test(name)
        ? [__t('다른 앱이 마이크를 쓰고 있어요'), __t('통화나 녹음을 끄고 다시 눌러 주세요')]
        : [__t('마이크를 찾지 못했어요'), __t('이어폰을 뺐다 꽂거나 다른 폰으로 해 보세요')];
    root().querySelectorAll(".mic-help, .mic-help + .get-app").forEach((x) => x.remove());
    if (!at || !at.isConnected) { toast(head, 2600); return; }
    const card = document.createElement("div");
    card.className = "mic-help gm-card";
    card.setAttribute("role", "alert");
    card.innerHTML = `${icon("mic")}<span><b>${esc(head)}</b><small>${esc(how)}</small></span>`;
    at.before(card);
    const get = Links.installCard("mic");   // 웹에서 마이크가 막힌 손님 — 앱으로 가는 길
    if (get) card.after(get);
  }

  return { micHelp, token: () => shown, show, bind, plaque, topbar, steps, av, icon, marquee, castLine, fmt, esc, toast, root };
})();
