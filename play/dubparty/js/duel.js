"use strict";
/* 더빙 파티 — 바로 대결: 모르는 배우가 먼저 녹음해 둔 한 줄과 같은 대사로 겨룬다(서버 = server/duel.mjs · 꺼져 있으면 이 화면들은 안 보인다).
 *   상대 찾기(find) → 상대 등장(versus) → 녹음실·시사(Game.quick 그대로 · P.dare.duel) → 결과(result: 상대 목소리 → 내 목소리 → 박자 → 승패) → 다음 상대.
 *   실시간이 아니다: 켜 둔 사람이 늘 두엇이라 기다림 없이 녹음과 겨룬다. 화면에서 «접속 중»이라고 말하지 않는다.
 *   상대 목소리는 내 녹음이 끝난 뒤에 처음 들린다(서로 못 듣고 녹음하는 게 이 게임의 재미다). 아직 아무도 없는 장면이면 첫 배우가 된다.
 * 내 목소리는 시작 화면에서 동의한 사람 것만 올라가고, 검사를 지나야 남이 듣는다. 7일 뒤 지운다 · 언제든 지울 수 있다. 이름·글은 안 보낸다. */
const Duel = (() => {
  const TRY = new URLSearchParams(location.search).get("duelTry") || "";   // 운영이 잠깐 여는 시험 표
  const hex = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const S = () => (state.duel = state.duel || { key: "", rules: 0, young: 0, win: 0, n: 0, run: 0, best: 0, met: [], skip: [], seen: 0 });
  const track = (n, p) => funnelTrack("duel_" + n, p || {});
  const lastLine = (c) => c.lines[c.lines.length - 1];
  const btn = (act, text, color, icon = "", more = "") => `<button class="btn btn-${color}" data-act="${act}" ${more}>${icon ? UI.icon(icon) : ""}<span>${UI.esc(text)}</span></button>`;
  const say = (e) => UI.toast(e && e.code === "slow" ? __t('연결이 늦어요') : __t('연결이 안 돼요. 잠시 후 다시 시도해 주세요.'), 2600);
  let conf = { on: false }, rows = null, back = () => Hub.back();

  async function call(method, path, q = {}, body) {
    if (TRY) q = { ...q, t: TRY };
    const s = new URLSearchParams(q).toString();
    const [res, j] = await Net.ask(`${Net.api}/v1/duel/${path}${s ? "?" + s : ""}`, { method, body, headers: S().key ? { "x-dp-token": S().key } : {} }, body ? 20000 : 8000, async (r) => [r, await r.json().catch(() => ({}))]);
    if (!res.ok || !j.ok) { const e = new Error(j.err || "net"); e.code = j.err || "net"; throw e; }
    return j;
  }
  const shown = () => conf.on && !S().young;
  const clips = () => clipOrder().map((i) => CLIPS[i]).filter((c) => Shop.clipOpen(c) && c.lines.length > 1);

  /** 켤 때 한 번(부팅을 막지 않는다) — 서버가 꺼져 있으면 여기서 끝 */
  async function init() {
    try { conf = await call("GET", "config"); } catch (e) { conf = { on: false }; }
    if (!shown()) return;
    if (S().key && S().rules) try { rows = (await call("GET", "mine")).rows; } catch (e) { /* 다음에 켤 때 */ }
    if (UI.root().dataset.screen === "home" && ["home", "party"].includes(Hub.tab) && !Scene.playing()) Hub.back();
  }

  /* ── 입구 ── */
  /** 홈·파티 탭 큰 줄 — 겨루는 얼굴 둘 */
  function entry(place) {
    if (!shown()) return "";
    const s = S();
    return `<button class="duel-entry" data-act="duel" data-place="${place}"><span class="duel-pair">${UI.av({ name: "", av: RoomPlay.me.av }, "sm")}<b class="vs">VS</b>${UI.av({ name: "", av: (RoomPlay.me.av + 3) % AVATARS.length }, "sm")}</span>
      <span class="duel-txt"><b>${__t('바로 대결')}</b><small>${s.run > 1 ? __t('{0}연승 중', s.run) : __t('다른 배우와 같은 대사로')}</small></span>${UI.icon("next")}</button>`;
  }
  const total = () => (rows || []).reduce((a, r) => ({ fights: a.fights + r.fights, wins: a.wins + r.wins, laughs: a.laughs + r.laughs }), { fights: 0, wins: 0, laughs: 0 });
  /** 홈 맨 위 한 줄 — 그새 내 목소리에 도전한 사람 */
  function news() {
    const t = total(), fresh = t.fights - S().seen;
    if (!shown() || fresh < 1) return "";
    return `<button class="dare-row dare-news" data-act="duelmine">${UI.av({ name: "", av: RoomPlay.me.av }, "sm")}<span class="dare-who"><b>${UI.esc(__t('내 목소리에 {0}명이 도전했어요', fresh))}</b></span>${UI.icon("next")}</button>`;
  }
  const acts = { duel: (el) => open(el.dataset.place, () => Hub.back()), duelmine: () => mine(() => Hub.back()) };

  function open(place, to) {
    back = to || back;
    track("open", { place });
    if (S().rules !== conf.rules) return gate();
    find();
  }
  /** 처음 한 번 — 태어난 해 + 규칙. 기준보다 어리면 이 폰에선 입구를 닫는다(왜인지는 말하지 않고 친구 방을 권한다) */
  function gate() {
    const year = new Date().getFullYear();
    UI.show("duel", `${UI.plaque(__t('바로 대결'))}
      <div class="body duel-gate">
        <div class="duel-pair big">${UI.av(RoomPlay.me, "xl")}<b class="vs">VS</b><span class="duel-q" aria-hidden="true">${UI.icon("mic")}</span></div>
        <div class="gm-card duel-rules"><b>${__t('내 목소리도 다른 배우의 상대가 돼요')}</b>
          <ul><li>${__t('누구나 들을 수 있고 7일 뒤 지워져요')}</li><li>${__t('욕설·야한 말·괴롭힘·개인 정보는 안 돼요')}</li><li>${__t('어기면 내려가고, 되풀이하면 못 올려요')}</li></ul></div>
        <label class="duel-year"><span>${__t('태어난 해')}</span><input id="duelYear" class="code-input" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="0000"></label>
      </div>
      <footer class="foot">${btn("back", __t('뒤로'), "ghost")}${btn("go", __t('동의하고 시작'), "gold")}</footer>`, {
      back: () => back(),
      go: () => {
        const y = +document.getElementById("duelYear").value, s = S();
        if (!(y > 1900 && y <= year)) { UI.toast(__t('태어난 해를 숫자 네 개로 적어 주세요')); return; }
        const ok = year - y > conf.minAge;   // 생일을 묻지 않으니 한 해를 더 본다
        track("gate", { ok: ok ? 1 : 0 });
        if (!ok) { s.young = 1; saveState(); UI.toast(__t('친구 방에서 같이 해 보세요'), 2600); return Hub.open("party"); }
        s.rules = conf.rules;
        if (!s.key) s.key = hex();
        saveState();
        find();
      },
    });
  }

  /* ── 상대 찾기 ── */
  async function find() {
    const s = S(), list = clips();
    UI.show("duel", `${UI.plaque(__t('바로 대결'))}<div class="body duel-vs"><div class="duel-pair big">${UI.av(RoomPlay.me, "xl")}<b class="vs">VS</b><span class="duel-q spin" aria-hidden="true">${UI.icon("mic")}</span></div><div class="duel-line" role="status">${__t('상대를 고르는 중')}</div></div>
      <footer class="foot">${btn("back", __t('뒤로'), "ghost")}</footer>`, { back: () => back() });
    const here = UI.token(), t0 = Date.now();
    let v;
    try { v = (await call("GET", "next", { lang: LANG, clips: list.map((c) => c.id).join(","), not: s.met.join(","), skip: s.skip.join(",") })).voice; }
    catch (e) {
      if (UI.token() !== here) return;
      if (e.code === "off") { conf.on = false; UI.toast(__t('지금은 쉬는 중이에요')); return back(); }
      const root = UI.root();
      root.querySelector(".duel-line").textContent = __t('연결이 안 돼요. 잠시 후 다시 시도해 주세요.');
      root.querySelector(".duel-q").classList.remove("spin");
      root.querySelector(".foot").insertAdjacentHTML("beforeend", btn("retry", __t('다시 시도'), "gold"));
      root.querySelector('[data-act="retry"]').addEventListener("click", (e2) => { e2.stopPropagation(); find(); });
      return;
    }
    let clip = v && list.find((c) => c.id === v.clip && lastLine(c).id === v.line);
    if (!clip) {   // 붙을 목소리가 없다 — 아직 안 해 본 장면의 첫 배우가 된다
      v = null;
      const did = new Set((rows || []).map((r) => r.clip));
      clip = list.find((c) => !did.has(c.id) && c !== (P && P.clip)) || list[0];
    }
    const g = { duel: true, v, clip, voice: v ? getVoice(v).catch(() => null) : null };
    await new Promise((ok) => setTimeout(ok, Math.max(0, 700 - (Date.now() - t0))));
    if (UI.token() === here) versus(g);
  }
  async function getVoice(v) {
    const blob = await Net.ask(`${Net.api}/v1/duel/v/${v.id}${TRY ? "?t=" + TRY : ""}`, {}, 15000, (r) => { if (!r.ok) throw new Error("voice"); return r.blob(); });
    const buf = await AudioKit.decodeBlob(blob);
    if (!buf) throw new Error("decode");
    return v.fx ? AudioKit.voice(buf, v.fx) : buf;
  }

  function versus(g) {
    const { v, clip } = g, line = lastLine(clip);
    track("match", { empty: v ? 0 : 1, clip: clip.id });
    UI.show("duel", `${UI.plaque(__t('바로 대결'))}
      <div class="body duel-vs">
        <div class="duel-pair big in">${UI.av(RoomPlay.me, "xl")}<b class="vs">VS</b>${v ? UI.av({ name: "", av: v.av }, "xl") : `<span class="duel-q" aria-hidden="true">${UI.icon("mic")}</span>`}</div>
        <div class="duel-line">${v ? (v.fights ? __t('{0}전 {1}승 배우', v.fights, v.wins) : __t('첫 대결인 배우')) : __t('이 장면의 첫 배우예요!')}</div>
        ${UI.marquee(`<img class="scene" src="${IMG(Scene.cutAt(clip, line.start))}" alt=""><div class="scene-hud"><span class="chip">${UI.esc(__t(clip.title))}</span></div>`, "sm")}
        <div class="act-say">“${UI.esc(__t(line.text))}”</div>
      </div>
      <footer class="foot">${btn("back", __t('뒤로'), "ghost")}${btn("go", __t('녹음하기'), "gold", "mic")}</footer>`, {
      back: () => back(),
      go: (el) => { if (el.getAttribute("aria-busy")) return; el.setAttribute("aria-busy", "true"); AudioKit.ac(); Game.quick(clip, true, g).then((ok) => { if (ok === false) el.removeAttribute("aria-busy"); }); },
    });
  }

  /* ── 결과 ── */
  function result() {
    const g = P.dare, { v, clip } = g, line = lastLine(clip), tk = Party.take(line, 0), s = S();
    const my = Math.round((tk.score || 0) * 100), him = v ? v.score : 0, beat = my > him, draw = !!v && my === him;
    if (!g.done) {   // 다시 들으러 돌아와도 전적은 한 번
      g.done = true;
      if (v) {
        s.met = [...s.met, v.id].slice(-150);
        s.n++;
        if (beat) { s.win++; s.run++; s.best = Math.max(s.best, s.run); } else if (!draw) s.run = 0;
        call("POST", "fought/" + v.id, { beat: beat ? 1 : 0 }).catch(() => {});
      }
      saveState();
      track("result", { win: v ? (draw ? 2 : beat ? 1 : 0) : 3, run: s.run, clip: clip.id });
      upload(g, clip, line, tk);
    }
    const side = (who, av, name) => `<button class="duel-side ${who}" data-act="hear" data-who="${who}" ${who === "him" && !v ? 'aria-disabled="true"' : ""}>${v || who === "me" ? UI.av({ name: "", av }, "lg") : `<span class="duel-q" aria-hidden="true">${UI.icon("mic")}</span>`}
      <b>${UI.esc(name)}</b><span class="act-bar"><i></i></span><strong>0%</strong>${UI.icon("speaker")}</button>`;
    UI.show("duel", `${UI.plaque(__t('바로 대결'))}
      <div class="body duel-result">
        ${UI.marquee(`<img class="scene" src="${IMG(Scene.cutAt(clip, line.start))}" alt="">`, "sm")}
        <div class="act-say">“${UI.esc(__t(line.text))}”</div>
        <div class="duel-sides">${side("him", v ? v.av : 0, v ? __t('상대') : __t('빈 자리'))}${side("me", RoomPlay.me.av, __t('나'))}</div>
        <div class="duel-verdict" role="status" hidden></div>
        <div class="duel-small">${v ? `<button class="chip chip-btn" data-act="laugh">${UI.icon("chat")}${__t('웃겼어요')}</button><button class="chip chip-btn chip-soft" data-act="report">${__t('신고')}</button>` : `<span class="dare-note">${__t('다음 배우가 이 목소리와 겨뤄요')}</span>`}
          <button class="chip chip-btn chip-soft" data-act="pull">${__t('내 목소리 빼기')}</button></div>
      </div>
      <footer class="foot">${btn("back", __t('홈'), "ghost")}${btn("next", __t('다음 상대'), "gold", "next")}</footer>`, {
      back: () => back(),
      hear: (el) => hear(el.dataset.who),
      laugh: (el) => { if (el.getAttribute("aria-pressed")) return; el.setAttribute("aria-pressed", "true"); track("laugh"); call("POST", "laugh/" + v.id).catch(() => {}); UI.toast(__t('상대에게 웃음을 보냈어요')); },
      report: () => report(g),
      pull: async (el) => {
        if (el.getAttribute("aria-busy")) return;
        el.setAttribute("aria-busy", "true");
        try { const id = await g.sent; if (id) await call("POST", "delete/" + id); g.sent = Promise.resolve(""); if (rows) rows = rows.filter((r) => r.id !== id); track("pull"); el.hidden = true; UI.toast(__t('지웠어요')); }
        catch (e) { el.removeAttribute("aria-busy"); say(e); }
      },
      next: async (el) => { if (el.getAttribute("aria-busy")) return; el.setAttribute("aria-busy", "true"); const at = UI.token(); track("next"); await ADS.afterCurtain(); if (UI.token() === at) find(); },
    });
    const here = UI.token(), root = UI.root(), img = root.querySelector(".marquee .scene"), $ = (q) => root.querySelector(q);
    const light = (who) => root.querySelectorAll(".duel-side").forEach((b) => b.classList.toggle("on", b.dataset.who === who));
    let turn = 0;
    /** 한 목소리를 튼다 → 끝까지 들었나 */
    async function hear(who) {
      const my = ++turn, buf = who === "me" ? tk.buffer : await g.voice;
      if (UI.token() !== here || my !== turn) return false;
      if (!buf) { if (who === "him") UI.toast(__t('목소리를 못 받았어요')); return false; }
      const t = (who === "me" ? tk.recAt : line.start + v.recAt) - CONFIG.latency, from = Math.max(0, line.start - 0.4);
      light(who);
      return new Promise((ok) => Scene.play(Scene.only(clip, line, from), from, Math.min(clip.dur, line.end + 0.5), { img, sounds: [{ buffer: buf, t }],
        onEnd: () => { if (UI.token() === here) light(""); ok(true); }, onAbort: () => { if (UI.token() === here) light(""); ok(false); } }));
    }
    function verdict(slow) {
      if (UI.token() !== here) return;
      for (const [who, n] of [["him", him], ["me", my]]) {
        const b = $(`.duel-side.${who}`), t0 = performance.now(), dur = slow ? 800 : 0;
        if (who === "him" && !v) { b.querySelector("strong").textContent = "-"; continue; }
        const step = (now) => { const k = dur ? Math.min(1, (now - t0) / dur) : 1, x = Math.round(n * (1 - (1 - k) ** 3)); b.querySelector("i").style.width = x + "%"; b.querySelector("strong").textContent = x + "%"; if (k < 1 && b.isConnected) requestAnimationFrame(step); };
        step(t0);
      }
      setTimeout(() => {
        if (UI.token() !== here) return;
        const box = $(".duel-verdict");
        box.className = "duel-verdict " + (!v ? "first" : draw ? "draw" : beat ? "win" : "lose");
        box.innerHTML = `<b>${!v ? __t('첫 배우!') : draw ? __t('비겼어요!') : beat ? __t('이겼어요!') : __t('아깝다!')}</b>${beat && v && s.run > 1 ? `<span>${__t('{0}연승', s.run)}</span>` : ""}`;
        box.hidden = false;
        if (v) $(`.duel-side.${beat ? "me" : "him"}`).classList.toggle("crown", !draw);
        if (slow && typeof Sound !== "undefined" && (beat || !v)) Sound.sfx("curtain");
      }, slow ? 850 : 0);
    }
    if (g.shown) return verdict(false);
    g.shown = true;
    (async () => { if (v && !await hear("him") && UI.token() === here) { /* 못 받았거나 끊겼다 — 박자로 바로 가린다 */ } else if (UI.token() === here) await hear("me"); verdict(true); })();
  }

  /** 내 줄 올리기 — 말이 잡힌 녹음만. 실패해도 판은 그대로(다음에 또 올린다) → g.sent 가 번호를 돌려준다 */
  function upload(g, clip, line, tk) {
    g.sent = (async () => {
      if (!tk.blob || !tk.span) return "";
      try {
        const j = await call("POST", "new", { clip: clip.id, line: line.id, lang: LANG, av: RoomPlay.me.av, score: Math.round((tk.score || 0) * 100), recAt: (tk.recAt - line.start).toFixed(3), fx: tk.effect && tk.effect !== "plain" ? tk.effect : "", agree: S().rules }, tk.blob);
        track("upload", { ok: 1 });
        return j.id;
      } catch (e) { track("upload", { ok: 0, err: e.code || "net" }); return ""; }
    })();
  }

  /** 신고 · 이 배우 그만 만나기 */
  function report(g) {
    const why = [[1, __t('불쾌해요')], [2, __t('욕설이나 괴롭힘이에요')], [3, __t('개인 정보나 광고예요')], [4, __t('아이가 위험해요')]];
    UI.show("duel", `${UI.plaque(__t('무엇이 문제인가요?'))}<div class="body duel-report">${why.map(([n, t]) => btn("send", t, "blue", "", `data-n="${n}"`)).join("")}${btn("skip", __t('이 배우 그만 만나기'), "ghost")}
      <a class="sc-mail" href="mailto:contact@dumbgamelab.com?subject=DubParty%20${g.v.id}">contact@dumbgamelab.com</a></div><footer class="foot">${btn("back", __t('뒤로'), "ghost")}</footer>`, {
      back: () => result(),
      skip: () => { block(g.v); track("block"); UI.toast(__t('이제 안 만나요')); find(); },
      send: async (el) => {
        if (el.getAttribute("aria-busy")) return;
        el.setAttribute("aria-busy", "true");
        const here = UI.token();
        try { await call("POST", "report/" + g.v.id, { reason: el.dataset.n }); }
        catch (e) { if (e.code !== "gone") { if (UI.token() === here) { el.removeAttribute("aria-busy"); say(e); } return; } }
        block(g.v); track("report", { idx: +el.dataset.n });
        UI.toast(__t('신고했어요. 이 목소리는 이제 안 나와요'), 2600);
        if (UI.token() === here) find();
      },
    });
  }
  const block = (v) => { const s = S(); s.skip = [...new Set([...s.skip, v.by])].slice(-150); saveState(); };

  /** 내 목소리 — 몇 명이 도전했고 몇 번 지켰나 · 한 번에 지우기 */
  async function mine(to) {
    back = to || back;
    const t = total(), s = S();
    s.seen = t.fights; saveState();
    const list = (rows || []).filter((r) => r.status !== "gone").map((r) => ({ r, c: CLIPS.find((x) => x.id === r.clip) })).filter((x) => x.c);
    UI.show("duel", `${UI.plaque(__t('내 목소리'))}
      <div class="body duel-mine"><div class="gm-card duel-sum"><span><b>${t.fights}</b>${__t('도전')}</span><span><b>${t.wins}</b>${__t('지킴')}</span><span><b>${t.laughs}</b>${__t('웃음')}</span></div>
        ${list.slice(0, 8).map(({ r, c }) => `<div class="dare-row"><img class="dare-cut" src="${IMG(c.cuts[c.cuts.length - 1].img)}" alt=""><span class="dare-who"><b>${UI.esc(__t(c.title))}</b></span><strong>${r.status === "live" ? __t('{0}전 {1}승', r.fights, r.wins) : __t('검사 중')}</strong></div>`).join("")}
        ${list.length ? `<button class="chip chip-btn chip-soft" data-act="wipe">${__t('내 목소리 모두 지우기')}</button>` : ""}</div>
      <footer class="foot">${btn("back", __t('뒤로'), "ghost")}${btn("go", __t('바로 대결'), "gold", "mic")}</footer>`, {
      back: () => back(), go: () => open("mine"),
      wipe: async (el) => {
        if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = __t('정말 지우기'); return; }
        try { await call("POST", "delete"); } catch (e) { return say(e); }
        rows = []; s.seen = 0; saveState(); track("wipe"); UI.toast(__t('지웠어요')); mine();
      },
    });
  }
  return { init, entry, news, acts, open, find, result, versus, get on() { return shown(); } };
})();
