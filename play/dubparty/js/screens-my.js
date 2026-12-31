"use strict";
/* 더빙 파티 — 내 장면 만들기: 고르기 → (15초 넘으면 자르기) → 말하는 자리를 알아서 찾아(my-vad.js) 곧장 녹음실. 누르기·대사는 «고치기»에서만 연다.
 * 왜: 자르기 → 누르기 → 대사 셋을 지나야 녹음이라 고른 60명 중 28명이 그 전에 나갔다(12-29 실측).
 * 영상은 시스템 사진 선택기로만 받는다(<input type=file>) — 갤러리 전체 권한을 묻지 않는다. 파일 이름·대사 글은 계측에 안 보낸다. */
const Maker = (() => {
  const MAX = 15, MIN = 1.5, MAX_LINES = 12;
  const EARLY = 0.12;       // 소리를 듣고 누르는 손은 늦다 — 시작을 이만큼 당긴다
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const track = (n, p) => funnelTrack("myclip_" + n, p);
  const $ = (s) => UI.root().querySelector(s);
  const muted = () => !!(window.DGL_AUDIO && DGL_AUDIO.muted(false));
  let M = null, input = null, leave = null, picks = 0, wake = null, how = null;   // how = «지금 찍기»로 들어온 영상이면 camera

  const btn = (act, text, color, icon = "", extra = "") => `<button class="btn btn-${color}" data-act="${act}" ${extra}>${icon ? UI.icon(icon) : ""}<span>${UI.esc(text)}</span></button>`;
  const view = (inner = "") => `<div class="my-view gm-panel"><div class="my-screen" id="myScreen"></div>${inner}</div>`;
  const sec = (t) => `0:${t.toFixed(1).padStart(4, "0")}`;

  /** 손님 영상 한 대 — 화면을 옮겨도 같은 <video> 를 이어 쓴다(다시 푸느라 깜빡이지 않게) */
  function mount(at) {
    M.v.muted = muted();
    $("#myScreen").append(M.v);
    if (Math.abs(M.v.currentTime - at) > 0.05) M.v.currentTime = at;
  }
  /** 소리가 막힌 브라우저면 소리 없이라도 튼다 */
  const roll = async () => {
    try { await M.v.play(); } catch (e) { if (!M || e.name !== "NotAllowedError") return; M.v.muted = true; M.v.play().catch(() => {}); }
  };
  /** 화면이 떠 있는 동안만 매 프레임 */
  function loop(fn) {
    const here = UI.token();
    const step = () => { if (UI.token() !== here || !M) return; fn(M.v.currentTime - M.from); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function drop() {
    if (!M) return;
    M.v.pause(); M.v.removeAttribute("src"); M.v.load(); M.v.remove();
    URL.revokeObjectURL(M.url);
    M = null;
  }
  const quit = (ok) => { drop(); (leave || Hub.back)(ok); };

  /** 홈·만들기에서 눌렀다 — 만든 장면이 아직 없으면 완성 예시부터(12-24 실측: 곧장 선택기를 열면 24명 중 10명이 안 고르고 닫았다) */
  function pick(place, back) {
    leave = back || Hub.back;
    if (MyClips.list.length) return choose(place);
    track("intro", { place });
    intro(place);
  }

  /* ── 예시 — 우리 장면 앞 세 마디를 두 번: ① 말하는 자리가 막대로 잡힌다 ② 같은 장면이 다른 목소리로 나온다. 소리는 첫 바퀴만 ── */
  function intro(place) {
    const clip = CLIPS[0], lines = clip.lines.slice(0, 3), to = lines[lines.length - 1].end + 0.1;
    const roles = clip.roles.map((r) => r.id);
    let dead = false, held = false, round = 0, timer = 0, voices = null;
    UI.show("my-intro", `${UI.plaque(__t("내 영상으로 장면 만들기"))}
      <div class="my-body"><div class="my-view gm-panel"><div class="my-screen"><img class="scene" id="demo" src="${IMG(clip.cuts[0].img)}" alt=""></div><span class="chip my-time">${__t("미리 듣기")}</span></div>
        <p class="my-say" id="demoSay"></p>
        <div class="my-track" id="track"></div>
        <p class="my-step" id="demoStep"></p>
      </div>
      <footer class="foot">${btn("back", __t("뒤로"), "ghost")}${MyClips.camera() ? btn("shoot", __t("지금 찍기"), "blue") : ""}${btn("choose", __t("영상 고르기"), "gold", MyClips.camera() ? "" : "next")}</footer>`, {
      back: () => quit(), choose: () => { rest(); choose(place); }, shoot: () => { rest(); choose(place, true); },
      onLeave: () => { dead = true; wake = null; rest(); if (off) off(); },
    });
    const rest = () => { held = true; clearTimeout(timer); Scene.stop(); };
    const seg = (l, end) => `<i class="my-seg r${roles.indexOf(l.role) + 1}" style="margin-left:${l.start / to * 100}%;width:${(end - l.start) / to * 100}%"></i>`;
    function pass(dub) {
      if (dead || held) return;
      $("#demoStep").innerHTML = `${UI.icon(dub ? "mic" : "play")}<b>${dub ? __t("내 폰 영상에 목소리를 입혀요") : __t("말하는 자리를 알아서 찾아요")}</b>`;
      const next = () => { if (dub) round++; timer = setTimeout(() => pass(!dub), 700); };
      Scene.play(clip, 0, to, {
        img: $("#demo"), mute: round > 0 || muted(), onEnd: next, onAbort: () => {},
        sounds: lines.map((l, i) => ({ t: l.start, buffer: voices && voices[i] && voices[i][dub ? 1 : 0] })).filter((x) => x.buffer),
        onTick: (t) => {
          const on = lines.find((l) => t >= l.start && t <= l.end);
          $("#demoSay").textContent = on ? __t(on.text) : "";
          $("#track").innerHTML = lines.filter((l) => dub || t > l.start).map((l) => seg(l, dub ? l.end : Math.min(t, l.end))).join("") + `<i class="my-head" style="margin-left:${Math.min(99, t / to * 100)}%"></i>`;
        },
      });
    }
    wake = () => { if (dead) return; held = false; clearTimeout(timer); pass(false); };
    const off = window.DGL_PAUSE && DGL_PAUSE.on((p) => { if (p) rest(); else if (wake) wake(); });
    AudioKit.ac();   // 누른 손길 안에서 소리를 연다
    /* 원음을 못 받아도 그림·막대는 돈다 */
    Promise.all(lines.map((l) => AudioKit.loadGuide(clip.id, l.id).then((b) => b && [b, AudioKit.voice(b, "hamster")]).catch(() => null)))
      .then((v) => { voices = v; if (!held) pass(false); });
  }

  /** 선택기는 누른 손길 안에서 바로 연다 · shoot = 선택기 대신 카메라(안드 input capture) */
  function choose(place, shoot = false) {
    if (!input) {
      input = document.createElement("input");
      input.type = "file"; input.accept = "video/*"; input.hidden = true; input.id = "myFile";
      input.addEventListener("change", () => { const f = input.files[0]; input.value = ""; if (f) take(f); });
      input.addEventListener("cancel", () => { track("pick", { result: "cancel", how }); if (wake) wake(); });
      document.body.append(input);
    }
    how = shoot ? "camera" : "file";
    if (shoot) input.setAttribute("capture", "environment"); else input.removeAttribute("capture");
    track("start", { place, how });
    input.click();
  }

  /** 새 영상이 열린 뒤에야 앞 영상을 놓는다 — 고르기를 두 번 누르면 자르기 화면이 이미 떠 있는데, 먼저 놓으면 그 화면이 빈 영상을 만지다 죽었다(fe54775f9ae35010 · 220dad37a01234e7) */
  async function take(file) {
    const raw = MyMedia.grab(file), url = URL.createObjectURL(file), v = MyMedia.player(url, muted()), screen = UI.root().dataset.screen, turn = ++picks;
    v.className = "my-vid";
    UI.toast(__t("잠시만요"));
    const info = await MyMedia.probe(v);
    if (turn !== picks || UI.root().dataset.screen !== screen || !info) {   // 화면 번호로 재면 홈이 혼자 다시 그려질 때 고른 영상을 버린다
      v.removeAttribute("src"); URL.revokeObjectURL(url);
      if (!info) { track("pick", { result: "fail", reason: "open", how }); UI.toast(__t("이 영상은 열 수 없어요. 다른 영상을 골라 주세요")); if (wake) wake(); }
      return;
    }
    track("pick", { result: "ok", how });
    drop();
    M = { file, raw, url, v, ...info, from: 0, len: Math.min(MAX, info.dur), lines: [], media: null, meta: null };
    cut(info.dur <= MAX + 0.5);   // 다 쓸 만큼 짧으면 자를 것이 없다
  }

  /* ── 자르기 — 가운데 칸은 15초로 서 있고 필름을 민다. 오른쪽 손잡이로 짧게 ── */
  function cut(whole = false) {
    M.v.pause();
    UI.show("my-cut", `${UI.plaque(__t("장면 자르기"))}
      <div class="my-body">${view(`<span class="chip my-time" id="myTime"></span>`)}
        <div class="my-strip" id="strip"${whole ? " hidden" : ""}><div class="my-film" id="film"><div class="my-tiles" id="tiles"></div></div>
          <div class="my-window" id="win"><i class="my-head" id="head"></i><button class="my-grip" id="grip" aria-label="${__t("장면 자르기")}"></button></div></div>
        <div class="my-load" id="load"${whole ? "" : " hidden"}><div class="bar"><i id="loadFill" style="width:0%"></i></div><b>${__t("장면 담는 중")}</b></div>
      </div>
      <footer class="foot">${btn("back", __t("뒤로"), "ghost")}${btn("go", __t("녹음 시작"), "gold", "mic")}</footer>`, {
      back: () => quit(), go, onLeave: () => { dead = true; if (off) off(); if (thumb) { thumb.removeAttribute("src"); thumb.load(); } },
    });
    let dead = false, busy = false, thumb = null, timer = 0;
    const strip = $("#strip"), film = $("#film"), tiles = $("#tiles"), win = $("#win"), PAD = 16;
    const width = strip.clientWidth || UI.root().clientWidth - 32, pps = (width - PAD * 2) / Math.min(MAX, M.dur), TILE = 44;
    mount(M.from);
    function lay() {
      win.style.marginLeft = `${PAD}px`;
      win.style.width = `${M.len * pps}px`;
      tiles.style.width = `${M.dur * pps}px`;
      tiles.style.marginRight = `${width - PAD - M.len * pps}px`;
      $("#myTime").textContent = `${clock(M.from)} ~ ${clock(M.from + M.len)}`;
    }
    const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
    lay();
    film.scrollLeft = M.from * pps;
    film.addEventListener("scroll", () => {
      if (busy) return;
      M.from = clamp(film.scrollLeft / pps, 0, Math.max(0, M.dur - M.len));
      lay(); fillTiles(); M.v.pause();
      clearTimeout(timer);
      timer = setTimeout(replay, 160);
    }, { passive: true });
    function replay() { if (dead || busy) return; M.v.currentTime = M.from; roll(); }

    const grip = $("#grip");
    grip.addEventListener("pointerdown", (e) => {
      if (busy) return;
      grip.setPointerCapture(e.pointerId);
      const x0 = e.clientX, l0 = M.len;
      const move = (ev) => { M.len = clamp(l0 + (ev.clientX - x0) / pps, Math.min(MIN, M.dur), Math.min(MAX, M.dur - M.from)); lay(); };
      const end = () => { grip.removeEventListener("pointermove", move); replay(); };
      grip.addEventListener("pointermove", move);
      grip.addEventListener("pointerup", end, { once: true });
      grip.addEventListener("pointercancel", end, { once: true });
    });

    /* 필름 — 보이는 칸만 한 장씩 뽑는다(긴 영상에서도 가볍다) */
    const total = M.dur, n = Math.ceil(total * pps / TILE), done = new Set();
    let drawing = false;
    async function fillTiles() {
      if (drawing) return;
      drawing = true;
      if (!thumb) { thumb = MyMedia.player(M.url); await MyMedia.probe(thumb); }
      while (!dead && M) {
        const first = Math.max(0, Math.floor((film.scrollLeft - PAD) / TILE));
        let k = -1;
        for (let i = first; i < Math.min(n, first + Math.ceil(width / TILE) + 1); i++) if (!done.has(i)) { k = i; break; }
        if (k < 0) break;
        done.add(k);
        await MyMedia.seek(thumb, Math.min(total - 0.05, (k + 0.5) * TILE / pps));
        if (dead) break;
        const im = new Image();
        im.src = MyMedia.frame(thumb, 120); im.alt = "";
        im.style.gridColumn = k + 1;
        tiles.append(im);
      }
      drawing = false;
    }
    if (!whole) fillTiles();   // 자를 것이 없으면 필름도 안 뽑는다
    loop((t) => {
      $("#head").style.marginLeft = `${clamp(t / M.len, 0, 1) * 100}%`;
      if (!busy && !M.v.paused && (t >= M.len || M.v.ended)) M.v.currentTime = M.from;
      if (!busy && M.v.ended) roll();
    });
    /* 앱을 내렸다 오면 — 담던 것은 버리고 이 화면에서 다시 누른다 */
    let cancelled = false;
    const off = window.DGL_PAUSE && DGL_PAUSE.on((p) => { if (p) { cancelled = true; M && M.v.pause(); } else if (!busy) replay(); });
    if (whole) go(); else replay();

    async function go() {
      if (busy) return;
      busy = true; cancelled = false;
      M.v.pause();
      UI.root().querySelectorAll(".foot .btn").forEach((b) => b.setAttribute("aria-disabled", "true"));
      const slow = setTimeout(() => { if (!dead) $("#load").hidden = false; }, 350);
      let media = null, why = "read";
      try {
        media = await MyMedia.prep({ file: M.file, raw: M.raw, url: M.url, watched: M.v, from: M.from, len: M.len, dur: M.dur, alive: () => !dead && !cancelled,
          onProgress: (p) => { if (!dead) $("#loadFill").style.width = `${Math.round(p * 100)}%`; } });
      } catch (e) { why = String(e && e.name || "error").slice(0, 30); }
      clearTimeout(slow);
      if (dead) return;
      if (!media) {
        busy = false;
        $("#load").hidden = true;
        strip.hidden = false; fillTiles();
        UI.root().querySelectorAll(".foot .btn").forEach((b) => b.removeAttribute("aria-disabled"));
        if (!cancelled) { track("pick", { result: "fail", reason: why }); UI.toast(__t("이 영상은 열 수 없어요. 다른 영상을 골라 주세요")); }
        replay();
        return;
      }
      const found = MyVad.lines(media.pcm && new Float32Array(media.pcm), media.rate, M.len);
      M.media = media; M.meta = null;
      M.lines = found.lines.map((l, i) => ({ id: `l${i + 1}`, role: "r1", start: l.start, end: l.end, text: "" }));
      save(found.how);
    }
  }

  /* ── 누르기 — 영상이 한 번 도는 동안 배역 키를 누르고 있으면 그만큼이 대사 한 줄 ── */
  const bars = (lines, on) => lines.map((l) => `<i class="my-seg ${l.role}${l.id === on ? " on" : ""}" data-id="${l.id}" style="margin-left:${l.start / M.len * 100}%;width:${(l.end - l.start) / M.len * 100}%"></i>`).join("");
  function mark() {
    const taps = [], held = {};
    let running = false, over = false, dead = false;
    const key = (r, color) => `<button class="my-key ${color}" data-role="${r}"><i class="gw"><span class="gl gl-mic" aria-hidden="true"></span></i><b>${__t("배역 {0}", r.slice(1))}</b></button>`;
    UI.show("my-mark", `${UI.plaque(__t("말하는 동안 꾹 누르세요"))}
      <div class="my-body">${view(`<span class="chip my-time" id="myTime"></span>`)}
        <div class="my-track" id="track"></div>
        <div class="my-keys">${key("r1", "blue")}${key("r2", "orange")}</div>
      </div>
      <footer class="foot">${btn("back", __t("뒤로"), "ghost")}${btn("again", __t("다시"), "blue", "retry")}${btn("done", __t("다 했어요"), "gold", "", 'id="myDone" aria-disabled="true"')}</footer>`, {
      back: () => lines(), again: () => start(700), done: () => finish(),
      onLeave: () => { dead = true; clearTimeout(timer); if (off) off(); M && M.v.pause(); },
    });
    let timer = 0;
    mount(M.from);
    const now = () => clamp(M.v.currentTime - M.from, 0, M.len);
    function start(ms) {
      clearTimeout(timer);
      taps.length = 0; running = over = false;
      for (const r of Object.keys(held)) delete held[r];
      M.v.pause(); M.v.currentTime = M.from;
      paint();
      timer = setTimeout(go, ms);
    }
    function go() { if (dead || running || over) return; clearTimeout(timer); running = true; roll(); }
    function press(r) {
      if (over || taps.length >= MAX_LINES) return;
      if (!running) go();
      const prev = taps.filter((l) => l.role === r).pop();
      held[r] = clamp(now() - EARLY, prev ? prev.end + 0.02 : 0, M.len);
      if (navigator.vibrate) navigator.vibrate(10);
    }
    function lift(r) {
      if (held[r] == null) return;
      const a = held[r], b = now();
      delete held[r];
      if (b - a < 0.25) return;   // 스친 손
      taps.push({ id: `l${taps.length + 1}`, role: r, start: a, end: Math.min(M.len, Math.max(b, a + 0.4)), text: "" });
      paint();
    }
    function paint() {
      const live = Object.keys(held).map((r) => ({ id: "", role: r, start: held[r], end: now() }));
      $("#track").innerHTML = `${bars([...taps, ...live])}<i class="my-head" style="margin-left:${now() / M.len * 100}%"></i>`;
      $("#myTime").textContent = `${sec(now())} / ${sec(M.len)}`;
      $("#myDone").setAttribute("aria-disabled", taps.length ? "false" : "true");
    }
    UI.root().querySelectorAll(".my-key").forEach((k) => {
      const r = k.dataset.role, up = () => { k.classList.remove("on"); lift(r); };
      k.addEventListener("pointerdown", (e) => { e.preventDefault(); k.setPointerCapture(e.pointerId); k.classList.add("on"); press(r); });
      k.addEventListener("pointerup", up);
      k.addEventListener("pointercancel", up);
      k.addEventListener("contextmenu", (e) => e.preventDefault());
    });
    loop((t) => {
      if (!running || over) return;
      if (t >= M.len - 0.03 || M.v.ended) {
        Object.keys(held).forEach(lift);
        over = true;
        M.v.pause();
        if (taps.length) return finish();
      }
      paint();
    });
    /* 앱을 내리면 반쯤 누른 줄은 버리고 처음부터 */
    const off = window.DGL_PAUSE && DGL_PAUSE.on((p) => { if (p) { clearTimeout(timer); M.v.pause(); } else start(900); });
    function finish() {
      if (!taps.length || dead) return;
      Object.keys(held).forEach(lift);
      M.meta.lines = taps.slice().sort((a, b) => a.start - b.start);
      MyClips.put(M.meta);   // 대표 그림은 녹음 시작 때 새로 뽑는다
      track("lines", { n: taps.length, idx: MyClips.list.length, result: "hand" });
      lines();
    }
    start(900);
  }

  /** 줄마다 대표 그림 한 장(그 대사가 시작하는 순간) */
  async function stills() {
    const s = M, v = MyMedia.player(s.url), out = [];
    if (await MyMedia.probe(v)) for (const l of s.lines) {
      if (M !== s) break;   // 뽑는 사이 화면을 떠났다
      const t = Math.min(s.len - 0.05, l.start + 0.1);
      await MyMedia.seek(v, s.from + t);
      out.push({ line: l.id, t: l.start, src: MyMedia.frame(v) });
    }
    v.removeAttribute("src"); v.load();
    return M === s ? out : [];
  }
  const day = (t) => { const d = new Date(t); return Math.floor((t - d.getTimezoneOffset() * 60000) / 86400000); };

  /** 저장하고 곧장 녹음실로 — 못 열면 장면 화면(거기서 고치기·녹음) */
  async function save(how) {
    const here = UI.token(), shots = await stills();
    if (UI.token() !== here || !M) return;
    const last = MyClips.list[0], made = Date.now();
    const n = 1 + Math.max(0, ...MyClips.list.map((m) => m.n || 0));
    M.meta = { id: `my${made}`, n, title: __t("내 장면 {0}", n), dur: M.len, w: M.w, h: M.h, from: M.media.from, lines: M.lines, stills: shots, bgm: M.media.pcm ? 0 : 1, made };
    const ok = await MyClips.create(M.meta, M.media);
    if (!ok) UI.toast(__t("저장 공간이 모자라요. 지금만 쓸 수 있어요"));
    track("lines", { n: M.lines.length, idx: MyClips.list.length, result: ok ? "saved" : "temp", how });
    const gap = last ? day(made) - day(last.made) : 0;
    if (gap > 0 && !M.again) { M.again = 1; track("again", { n: gap }); }
    if (UI.token() !== here) return;
    const id = M.meta.id;
    drop();
    await record(id, "solo");
    if (UI.token() === here) shelf(id);
  }

  /* ── 대사 — 한 줄 = 배역·듣기·글·지우기. 줄을 고르면 위 막대에서 양 끝을 끌어 시각을 맞춘다 ── */
  function lines(sel) {
    const m = M.meta;
    let on = sel || m.lines[0].id, stop = null;
    const keep = () => MyClips.put(m);
    const row = (l) => `<div class="my-row ${l.role}${l.id === on ? " on" : ""}" data-id="${l.id}">
      <button class="my-role" data-act="role" data-id="${l.id}">${__t("배역 {0}", l.role.slice(1))}</button>
      <input class="my-text" data-id="${l.id}" maxlength="60" value="${UI.esc(l.text)}" placeholder="${__t("비워도 돼요")}" enterkeyhint="done" autocomplete="off">
      <button class="my-ic" data-act="hear" data-id="${l.id}" aria-label="${__t("미리 듣기")}">${UI.icon("speaker")}</button>
      <button class="my-del" data-act="del" data-id="${l.id}">${__t("지우기")}</button></div>`;
    UI.show("my-lines", `${UI.plaque(__t("대사 넣기"))}
      <div class="my-body ph-no-capture">${view(`<span class="chip my-time" id="myTime"></span>`)}
        <div class="my-track my-edit" id="track"></div>
        <div class="my-rows">${m.lines.map(row).join("")}
          <button class="my-row my-bgm" data-act="bgm" role="switch" aria-checked="${!!m.bgm}"><b>${__t("배경음")}</b><span class="switch ${m.bgm ? "on" : ""}"><i></i></span></button>
          ${btn("redo", __t("다시 누르기"), "blue", "retry")}</div>
      </div>
      <footer class="foot">${btn("back", __t("뒤로"), "ghost")}${btn("rec", __t("녹음 시작"), "gold", "mic")}</footer>`, {
      back: () => shelf(m.id), redo: () => { if (M) mark(); },
      role: (el) => { if (!M) return; const l = one(el.dataset.id); l.role = l.role === "r1" ? "r2" : "r1"; select(l.id); keep(); lines(l.id); },
      hear: (el) => { select(el.dataset.id); hear(); },
      del: (el) => { if (!M || m.lines.length < 2) return; m.lines = m.lines.filter((l) => l.id !== el.dataset.id); keep(); lines(); },
      bgm: () => { if (!M) return; m.bgm = m.bgm ? 0 : 1; keep(); lines(on); },
      rec: async (el) => {
        if (el.dataset.busy || !M) return;
        el.dataset.busy = 1;
        const here = UI.token();
        M.lines = m.lines.sort((a, b) => a.start - b.start);
        const shots = await stills();
        if (shots.length) m.stills = shots;
        await MyClips.put(m);
        if (UI.token() !== here) return;
        const id = m.id;
        drop();
        await record(id, "solo");
        if (UI.token() === here) shelf(id);   // 못 열었다 — 영상을 놓은 화면에 가두지 않는다
      },
      onLeave: () => { if (M) M.v.pause(); if (unpause) unpause(); },
    });
    const one = (id) => m.lines.find((l) => l.id === id);
    const unpause = window.DGL_PAUSE && DGL_PAUSE.on((p) => { if (p && M) { M.v.pause(); stop = null; } });
    mount(M.from + one(on).start);
    const del = UI.root().querySelectorAll(".my-del");
    if (del.length < 2) del[0].setAttribute("aria-disabled", "true");
    function select(id) {
      if (!M) return;
      on = id;
      UI.root().querySelectorAll(".my-row[data-id]").forEach((r) => r.classList.toggle("on", r.dataset.id === id));
      M.v.pause(); stop = null;
      M.v.currentTime = M.from + one(id).start;
      paint();
    }
    function hear() { if (!M) return; const l = one(on); M.v.currentTime = M.from + l.start; stop = l.end; roll(); }
    function paint() {
      const l = one(on);
      $("#track").innerHTML = bars(m.lines, on);
      $("#myTime").textContent = `${sec(l.start)} ~ ${sec(l.end)}`;
    }
    UI.root().querySelectorAll(".my-text").forEach((x) => {
      x.addEventListener("focus", () => { if (on !== x.dataset.id) select(x.dataset.id); });
      x.addEventListener("input", () => { one(x.dataset.id).text = x.value.trim(); });
      x.addEventListener("change", keep);
      x.addEventListener("keydown", (e) => { if (e.key === "Enter") x.blur(); });
    });
    /* 막대 — 다른 줄을 누르면 고르고, 고른 줄은 가까운 끝을 끈다 */
    const bar = $("#track");
    bar.addEventListener("pointerdown", (e) => {
      if (!M) return;
      const box = bar.getBoundingClientRect(), at = (x) => clamp((x - box.left) / box.width, 0, 1) * M.len;
      const t = at(e.clientX), l = one(on), grab = 22 / box.width * M.len;
      if (t < l.start - grab || t > l.end + grab) {
        const hit = m.lines.find((x) => t >= x.start && t <= x.end);
        if (hit) select(hit.id);
        return;
      }
      bar.setPointerCapture(e.pointerId);
      const left = Math.abs(t - l.start) < Math.abs(t - l.end);
      const move = (ev) => {
        const v = at(ev.clientX);
        if (left) l.start = clamp(v, 0, l.end - 0.3); else l.end = clamp(v, l.start + 0.3, M.len);
        M.v.currentTime = M.from + (left ? l.start : l.end);
        paint();
      };
      const end = () => { bar.removeEventListener("pointermove", move); keep(); hear(); };
      bar.addEventListener("pointermove", move);
      bar.addEventListener("pointerup", end, { once: true });
      bar.addEventListener("pointercancel", end, { once: true });
    });
    loop((t) => { if (stop != null && t >= stop) { M.v.pause(); stop = null; } });
    paint();
  }

  /** 녹음으로 — 여기부터는 우리 장면과 같은 길(Game.pickClip) */
  async function record(id, mode) {
    const here = UI.token(), clip = await MyClips.open(id);
    if (UI.token() !== here) return;
    if (!clip) { UI.toast(__t("이 영상은 열 수 없어요. 다른 영상을 골라 주세요")); return; }
    AudioKit.ac();
    Party.create(mode);
    Game.pickClip(clip);
  }

  /** 저장해 둔 장면 다시 고치기 */
  async function edit(id) {
    const here = UI.token(), clip = await MyClips.open(id), m = MyClips.get(id);
    if (UI.token() !== here || !clip) return;
    const url = LOCAL_MEDIA["v:" + id], v = MyMedia.player(url, muted());
    v.className = "my-vid";
    if (!await MyMedia.probe(v) || UI.token() !== here) return;
    M = { file: null, url, v, from: m.from, len: m.dur, w: m.w, h: m.h, lines: m.lines, meta: m };
    lines();
  }

  /* ── 장면 한 편 ── */
  function shelf(id) {
    drop();
    const m = MyClips.get(id);
    if (!m) return Hub.back();
    UI.show("my-scene", `${UI.plaque(__t("내 장면"))}
      <div class="my-body ph-no-capture"><div class="my-view gm-panel"><img class="my-still" src="${IMG(m.id + "-0")}" alt=""><span class="chip my-time">${UI.icon("clock")}${UI.fmt(m.dur)}</span></div>
        <input class="my-text my-name" maxlength="16" value="${UI.esc(m.title)}" aria-label="${__t("장면 이름")}" enterkeyhint="done" autocomplete="off">
        ${btn("solo", __t("혼자 하기"), "gold", "mic")}
        <div class="my-pair">${btn("party", __t("한 폰 파티"), "blue")}${btn("edit", __t("고치기"), "blue")}</div>
        ${Scenes.slot(id)}
        <button class="chip chip-btn chip-soft my-drop" data-act="drop">${__t("지우기")}</button>
      </div>
      <footer class="foot">${btn("back", __t("뒤로"), "ghost")}</footer>`, {
      back: () => Hub.back(), solo: () => record(id, "solo"), party: () => record(id, "party"), edit: () => edit(id),
      drop: async (el) => { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = __t("정말 지우기"); return; } if (!await Scenes.unshare(id)) return; await MyClips.remove(id); Hub.back(); },
      share: () => Scenes.share(id),
      unshare: async (el) => { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = __t("정말 지우기"); return; } const here = UI.token(); if (await Scenes.unshare(id) && UI.token() === here) shelf(id); },
    });
    Scenes.refresh(id);
    const name = $(".my-name");
    name.addEventListener("change", () => { m.title = name.value.trim() || __t("내 장면 {0}", m.n); m.named = 1; MyClips.put(m); });
    name.addEventListener("keydown", (e) => { if (e.key === "Enter") name.blur(); });
  }

  /** 홈·만들기·내 것 줄 — 저장한 게 없으면 큰 카드 한 장, 있으면 «새로» 칸 + 장면들 */
  function entry() {
    const own = MyClips.list;
    if (!own.length) return !MyClips.able() ? "" : `<button class="hub-card my-entry" data-act="mynew"><img src="${IMG("cut4")}" alt=""><span><b>${__t("내 영상으로 장면 만들기")}</b><small>${__t("내 폰 영상에 목소리를 입혀요")}</small></span>${UI.icon("next")}</button>`;
    const add = MyClips.able() ? `<button class="week-clip my-new" data-act="mynew"><span class="week-thumb"><img src="${IMG("cut4")}" alt=""></span><b>${__t("영상 고르기")}</b></button>` : "";
    return `<section class="week my-week"><div class="week-head"><b>${__t("내 장면")}</b></div><div class="week-row">${add}${own.map((m) => `<button class="week-clip" data-act="myscene" data-id="${m.id}"><span class="week-thumb"><img src="${IMG(m.id + "-0")}" alt=""></span><b>${UI.esc(m.title)}</b></button>`).join("")}</div></section>`;
  }
  return { pick, take, save, shelf, entry, edit, get draft() { return M; } };
})();
