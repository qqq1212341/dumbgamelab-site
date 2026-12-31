"use strict";
/* 더빙 파티 — 결과 영상 저장. 장면 컷 + 우리 목소리(막 하나) + 자막을 캔버스로 다시 돌려 MediaRecorder 로 굽는다(실시간 = 영상 길이).
 * 무료 = 장면 위 로고(앱 이름 + 내 이름) + 끝 카드 · 로고 빼기(보상형 clean_save · 젬) = 끝 카드만 · 프리미엄 = 아무것도 없음(SOT §7 ③).
 * 로고는 장면 그림 위에 얹는다 — 아래·오른쪽 끝은 틱톡·릴스·쇼츠 단추에 가리고 잘라 낼 수 있다(옛 22px 주소는 아무도 못 봤다).
 * 소리는 스피커로 안 내고 MediaStreamDestination 으로만 보낸다(굽는 동안 조용). 그림은 전부 assets/img 파일(장면 컷·무대·얼굴).
 * 영상의 짜임(훅 띠·한 줄 더빙 시간표·두 파형) = export-reel.js · 굽는 화면과 보내기 단추 = export-send.js. */
const Export = (() => {
  const W = 720, H = 1280;

  function supported() {
    return typeof MediaRecorder !== "undefined" && !!HTMLCanvasElement.prototype.captureStream;
  }
  /* 굽다가 앱이 죽은 폰 — 굽는 동안 표시를 세우고 끝나면 내린다. 앞 화면에서 표시가 선 채 다시 켜졌으면 굽다 죽은 것이다(뒤로 가면 표시를 내려 «손님이 끈 것»은 안 센다).
   * 갤럭시 S7(안드로이드 8 · exynos8890)이 보내기 화면에서 웹뷰째 꺼졌다(t-261227-qiou · 스택이 없어 확정은 아니다). 1번 = 장면 영상 디코더 없이 그림으로 · 2번부터 = 폰의 mp4 인코더 대신 webm. 7일 뒤 처음으로 */
  const Fell = (() => {
    const KEY = "dubparty_bake", WEEK = 7 * 864e5;
    const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)) || {}; return v.n && Date.now() - v.at > WEEK ? { on: v.on } : v; } catch (e) { return {}; } };
    const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* 못 적으면 늘 하던 대로 굽는다 */ } };
    let checked = false;
    /** 지난 판이 굽다 죽은 횟수 — 켠 뒤 처음 볼 때 한 번 센다 */
    function count() {
      let v = read();
      if (!checked) {
        checked = true;
        if (v.on) { v = { n: (v.n || 0) + 1, at: Date.now() }; write(v); Shop.track("result_fail", { how: "bake_died", why: String(v.n) }); }
      }
      return v.n || 0;
    }
    return { count, mark: (on) => { count(); const { n, at } = read(); write(n ? { on, n, at } : { on }); } };
  })();

  /* mp4 녹화가 갓 들어간 안드로이드 웹뷰(126~132)는 mp4 로 안 굽는다 — 126 이 첫 판이고, 그 판 폰(레드미 12 · 126.0.6478)은 굽기 두 번이 다 웹뷰째 꺼졌다(159 는 88번 중 82번 끝까지).
   * 실제 폰에서 mp4 저장이 끝난 가장 낮은 판이 133(에뮬레이터)·138(폰)이라 그 밑은 못 믿는다(t-261227-qiou · 2026-12-31 실측) */
  function badMp4() {
    const m = /Android.*Chrome\/(\d+)/.exec(navigator.userAgent);
    return !!m && +m[1] >= 126 && +m[1] < 133;
  }
  function mime() {
    if (badMp4() || Fell.count() >= 2) for (const m of ["video/webm;codecs=vp8,opus", "video/webm"]) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m;
    for (const m of ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"]) {
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m;
    }
    return "";
  }
  const pull = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  const img = (name) => pull(IMG(name));

  const faceOf = (p) => "av-" + AVATARS[p.av].id;
  /* 영상 글꼴 = 화면과 같은 제목 글꼴(일본어·포르투갈어는 i18n 글꼴 — POP 에 한자·악센트가 없다) */
  const pop = (px) => `${px}px ${getComputedStyle(document.documentElement).getPropertyValue("--bz-pop").trim() || "'ONE Mobile POP', sans-serif"}`;

  /** 자막을 칸 너비에 맞춰 낱말에서 끊는다 — 두 줄이면 길이를 비슷하게 */
  function wrap(g, text, max) {
    if (g.measureText(text).width <= max) return [text];
    let words = text.split(" "), gap = " ";
    if (words.length < 3 && /[\u3040-\u30ff\u4e00-\u9fff]/.test(text)) { words = text.split(/(?<=[、。！？…　 ])/).flatMap((x) => (x.length > 9 ? x.match(/.{1,3}/gu) : [x])); gap = ""; }   // 일본어는 띄어쓰기가 없다 — 쉼표·세 글자 단위로 끊는다
    let best = [text], low = Infinity;
    for (let i = 1; i < words.length; i++) {
      const rows = [words.slice(0, i).join(gap), words.slice(i).join(gap)];
      const wide = Math.max(...rows.map((x) => g.measureText(x).width));
      if (wide < low) { low = wide; best = rows; }
    }
    return best;
  }

  /** 굽기 → Blob. party = 구울 판(보내기를 누른 순간의 판) · watermark = 장면 위 로고 · card = 끝 카드 · onProgress(0~1) · onCanvas(그리는 캔버스 · 영상 초) = 굽는 화면에 세운다 */
  async function render(job) {
    const hide = () => Fell.mark(document.hidden ? 0 : 1);   // 돌아오면 다시 세운다 — 내렸다 돌아온 굽기에서 죽은 것을 못 세어 다음 굽기가 또 무거운 길로 갔다
    Fell.mark(document.hidden ? 0 : 1);
    document.addEventListener("visibilitychange", hide);
    let release = () => {};
    try { return await bake(job, (fn) => { release = fn; }); }
    finally { document.removeEventListener("visibilitychange", hide); Fell.mark(0); release(); }
  }

  async function bake({ clip: source, party = P, act = 0, watermark = true, card = true, onProgress, onCanvas }, onRelease) {
    /* 굽는 십몇 초 사이 방장이 «방으로»를 누르면 폴링 sync 가 P 를 배역이 빈 새 판으로 바꾼다 — 여기서는 P 를 읽지 않는다(오류 72b313a4 재발) */
    const adlib = party.adlib, clip = await Reel.plan(source, party, act), short = !!clip.split && !adlib, hook = Reel.hook(source);   // short = 한 줄 더빙(원작 → 내 더빙)
    const names = [...new Set(clip.cuts.flatMap((c) => Scene.lipImages(c.img))), "bg-stage", ...party.players.map(faceOf), ...Audience.laughs.map((n) => "aud-" + n)];
    const pics = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await img(n)])));
    const logo = watermark || card ? await pull("assets/icon-512.png") : null;
    /* 움직이는 컷 영상 — 실시간으로 굽기 때문에 컷이 바뀔 때 감고 틀어 두면 그대로 그려진다.
     * 램 적은 폰·메모리 경고 뒤·굽다 죽은 폰·네이티브 크래시로 꺼졌던 폰(FELL)은 그림(입 여닫이)만 — 디코더 넷이 인코더와 한꺼번에 돈다. 손님 영상은 영상이 곧 장면이라 그대로 */
    const films = {};
    const failed = Fell.count() > 0;
    const still = () => !clip.my && (LOW_MEM || FELL || failed);
    // 지금 컷과 다음에 쓸 영상만 열어 디코더를 둘 이하로 유지한다.
    const openFilm = (n) => films[n] || (!clip.my && lowMem()) ? null : new Promise((ok) => {
      const v = document.createElement("video");
      v.muted = true; v.playsInline = true; v.preload = "auto";
      v.oncanplaythrough = () => ok(); v.onerror = () => { if (films[n] === v) delete films[n]; ok(); };
      films[n] = v; v.src = VID(n); v.load();
      if (clip.my) setTimeout(ok, 6000);   // 손님 영상은 «끝까지 받음» 신호가 안 올 수 있다 — 아래 roll 이 실제로 도는지 본다
    });
    const shutFilm = (n) => {
      const v = films[n];
      delete films[n];
      v.oncanplaythrough = v.onerror = null;
      v.pause(); v.removeAttribute("src"); v.load();   // 디코더까지 놓는다
    };
    /** 시각 t 에 쓸 영상만 남긴다 — 지금 컷 + 그다음 다른 영상 */
    const keepFilms = (t) => {
      const cut = Scene.cutOf(clip, t), rest = clip.cuts.slice(clip.cuts.indexOf(cut)).filter((c) => c.vid).map((c) => c.vid);
      const want = still() ? [] : [...new Set(rest)].slice(0, 2);
      for (const n of Object.keys(films)) if (!want.includes(n)) shutFilm(n);
      return Promise.all(want.map(async (n) => {
        await openFilm(n);
        const next = n !== cut.vid && rest.length && clip.cuts.find((c) => c.vid === n && c.t > t);   // 다음 영상이 중간부터면 미리 감아 둔다
        if (next && next.from && films[n]) films[n].currentTime = next.from;
      }));
    };
    onRelease(() => Object.keys(films).forEach(shutFilm));
    await keepFilms(0);
    if (clip.my && films[clip.id] && !films[clip.id].videoWidth) shutFilm(clip.id);
    if (!clip.my && films[clip.cuts[0].vid]) await MyMedia.seek(films[clip.cuts[0].vid], clip.cuts[0].from || 0);   // 첫 프레임 = 올린 앱의 미리보기 그림
    let filmKey = "", filmCut = null, held = null;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    /* 끝에 객석 웃음 — 영상만 퍼져도 «여기서 웃는 거다»가 남는다. 말이 없는 판·이어 더빙은 없이 끝난다 */
    const lastTake = clip.lines[clip.lines.length - 1].sound;
    const laugh = !adlib && lastTake && AudioKit.voiceSpan(lastTake.buffer) ? await Sound.load("laugh") : null;
    const TAIL = laugh ? (short ? 1.4 : 2.2) : 0.3, END = clip.dur + TAIL + (card ? (short ? 1.2 : 1.5) : 0);
    /* 앱을 내리면 그리기만 멈추고 녹화 시계는 간다 — 그림이 얼어붙은 영상이 된다. 그런 판은 버리고(null) 다시 굽는다 */
    let broke = document.hidden;
    const onHide = () => { if (document.hidden) broke = true; };
    document.addEventListener("visibilitychange", onHide);
    const c = AudioKit.ac();
    const dest = c.createMediaStreamDestination();
    const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const type = mime();
    const rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 2500000 } : undefined);
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise((ok) => { rec.onstop = () => ok(new Blob(chunks, { type: rec.mimeType || type || "video/webm" })); });

    const early = clip.my ? await ExportMy.roll(films[clip.id], clip.cuts[0].from) : 0;
    const t0 = clip.my ? c.currentTime - early : c.currentTime + 0.15, wall = performance.now();
    const srcs = [];
    for (const { sound } of clip.lines) {
      if (!sound) continue;
      const s = c.createBufferSource();
      s.buffer = sound.buffer;
      s.connect(dest);
      begin(s, sound.at, sound.from);
      if (sound.to) s.stop(t0 + sound.to);
      srcs.push(s);
    }
    if (clip.my) { const s = c.createBufferSource(); s.buffer = clip.bed; s.connect(dest); begin(s, 0); srcs.push(s); }   // 대사 구간만 지운 원래 소리
    /** 영상 시각 at 에 소리 시작 — from(그 토막의 시작)보다 앞서거나 이미 지난 만큼은 잘라 낸다 */
    function begin(s, at, from = 0) {
      const on = Math.max(from, at), when = t0 + on, late = Math.max(0, c.currentTime - when);
      s.start(when + late, on - at + late);
    }
    if (/webm/.test(type)) { const s = c.createConstantSource(); s.offset.value = 0; s.connect(dest); s.start(); srcs.push(s); }   // webm 은 소리가 한 번도 안 흐르면 그림까지 안 적는다(빈 파일) — 무음을 흘린다
    if (laugh) { const s = c.createBufferSource(); s.buffer = laugh; s.connect(dest); s.start(Math.max(c.currentTime, t0 + clip.dur - 0.15)); srcs.push(s); }

    const { x: sx, y: sy, w: sw, h: sh } = Reel.SCENE;
    let puff = 0;
    const own = clip.my && ExportMy.painter({ g, W, H, clip, film: films[clip.id], faceOf: (p) => pics[faceOf(p)], pop, wrap, act, party });
    const paintAt = (t, over = 0) => {
      if (card && over >= TAIL) return ending(over - TAIL);
      if (own) { own(t); laughing(over); stamp(); return Reel.band(g, W, hook, wrap); }
      const bg = pics["bg-stage"];
      if (bg) { const s = Math.max(W / bg.width, H / bg.height); g.drawImage(bg, (W - bg.width * s) / 2, 0, bg.width * s, bg.height * s); }
      const line = over > 0.15 && laugh ? null : clip.lines.filter((l) => t >= l.start - 0.1 && t <= l.end + 0.2).pop();   // 겹치면 다음 대사가 이긴다
      const v = line && line.sound ? Scene.loud(line.sound.buffer, t - line.sound.at) : 0;
      const now = Scene.cutOf(clip, t);
      if (now !== filmCut || (still() && Object.keys(films).length)) { filmCut = now; keepFilms(t); }
      const fv = now.vid && films[now.vid];
      if (fv && filmKey !== `${now.vid}@${now.t}`) { filmKey = `${now.vid}@${now.t}`; const want = (now.from || 0) + Math.max(0, t - now.t);
        if (Math.abs(fv.currentTime - want) > 0.08) {
          if (t > 0) { held = document.createElement("canvas"); held.width = sw; held.height = sh; held.getContext("2d").drawImage(cv, sx, sy, sw, sh, 0, 0, sw, sh); }   // 감는 몇 프레임은 앞 그림을 붙들어 깜빡이지 않는다
          fv.currentTime = want;
        }
        fv.play().catch(() => {});
      }
      const pic = pics[Scene.mouthAt(now.img, t, v)];
      if (held && ((fv && fv.readyState >= 2 && !fv.seeking) || t - now.t > 0.5)) held = null;
      const cut = held || (fv && fv.readyState >= 2 ? fv : pic);
      if (cut) {
        const since = t - Math.max(...clip.cuts.filter((c) => c.t <= t).map((c) => c.t), 0);
        const cw = cut.videoWidth || cut.width, ch = cut.videoHeight || cut.height;
        const s = Math.max(sw / cw, sh / ch) * (fv ? 1 : 1 + Math.min(since, 4) * 0.025);   // 그림 컷은 카메라가 천천히 다가간다(영상 컷은 그대로)
        g.save();
        g.beginPath(); g.rect(sx, sy, sw, sh); g.clip(); // shape-ok: 장면 칸 자르기(그림을 칸에 맞춤)
        g.drawImage(cut, sx + (sw - cw * s) / 2, sy + (sh - ch * s) / 2, cw * s, ch * s);
        g.restore();
      }
      if (line) {
        const p = !adlib && line.own && party.players[Party.speaker(line, act, party)];
        /* 말한 사람 얼굴 — 장면 아래 모서리에 걸친다(배역 순서대로 왼쪽·오른쪽 · 한 줄 더빙은 왼쪽 — 오른쪽은 앱 단추 자리). 목소리 크기만큼 커진다 */
        const face = p && pics[faceOf(p)];
        puff += (v - puff) * 0.35;
        const right = !short && clip.roles.findIndex((r) => r.id === line.role) % 2 === 1;
        const size = 196 * (1 + puff * 0.22), cx = right ? W - 160 : 106, cy = sy + sh - 78;
        if (face) g.drawImage(face, cx - size / 2, cy - size / 2, size, size);
        if (p) words(p.name, right ? cx - 112 : cx + 112, sy + sh - 22, 40, "#FFC93C", 300, right ? "right" : "left");
        /* 자막 — 내 말은 노랗게. 애드리브 대결의 결말 줄은 이름표가 말하니 물음을 세운다 */
        const say = adlib && adlib.duel && line.own ? __t('A vs B, 어느 쪽이 더 웃겨?') : __t(line.text);
        g.font = pop(52);
        const rows = wrap(g, say, 600), wide = Math.max(...rows.map((x) => g.measureText(x).width)), px = Math.min(rows.length > 1 ? 46 : 52, Math.floor(52 * 610 / Math.max(1, wide)));
        rows.forEach((row, i) => words(row, W / 2 - 10, Reel.SAY_Y + px * 0.36 + (i - (rows.length - 1) / 2) * px * 1.16, px, line.own ? "#FFC93C" : "#FFFFFF", 620));
        Reel.wave(g, line, t);
      }
      laughing(over);
      stamp();
      if (over <= 0.15 || !laugh) {
        const mine = short && t >= clip.lines[clip.lines.length - 1].start - 0.1;
        if (short) { if (mine || t < clip.split) Reel.tag(g, mine ? __t('내 목소리') : __t('원작'), mine ? Reel.MINE : Reel.ORIG, W - 44, sy + 18, pop); }
        else if (adlib && !party.relay) { const k = Number(t >= adlib.split); Reel.tag(g, adlib.names[k], adlib.order[k] < 0 ? Reel.ORIG : Reel.MINE, W - 44, sy + 18, pop); }
      }
      Reel.band(g, W, hook, wrap);
    };
    function laughing(over) {
      if (laugh && over > 0) {
        const pic = pics["aud-" + Audience.laughs[Math.floor(over / 0.17) % 2]], aw = W - 88, ah = aw / 3, ay = clip.my ? 840 : sy + sh + 26;
        if (pic) {
          g.save();
          g.beginPath(); g.roundRect(44, ay, aw, ah, 30); g.clip(); // shape-ok: 객석 그림 칸 자르기
          g.drawImage(pic, 44, ay, aw, ah);
          g.restore();
          g.lineWidth = 7; g.strokeStyle = "#141038"; g.stroke(); // shape-ok: 객석 칸 테
        }
      }
    }
    /** 테 두른 글자 한 줄 — 칸보다 길면 글자를 줄인다 */
    function words(text, x, y, px, color, max, align = "center") {
      g.textAlign = align; g.lineJoin = "round"; g.font = pop(px);
      const wide = g.measureText(text).width;
      if (wide > max) { px = Math.floor(px * max / wide); g.font = pop(px); }
      g.lineWidth = px * 0.26; g.strokeStyle = "#141038"; g.strokeText(text, x, y); // shape-ok: 글자 테
      g.fillStyle = color; g.fillText(text, x, y);
      return px;
    }
    function appLogo(x, y, size) {
      if (!logo) return;
      g.save();
      g.beginPath(); g.roundRect(x, y, size, size, size * 0.22); g.clip(); // shape-ok: 앱 아이콘 모서리(그림 자르기)
      g.drawImage(logo, x, y, size, size);
      g.restore();
      g.lineWidth = Math.max(4, size * 0.03); g.strokeStyle = "#141038"; g.stroke(); // shape-ok: 앱 아이콘 테
    }
    /** 스토어 이름을 큰 줄·작은 줄로 — 쌍점이 없는 이름은 가운데 낱말에서 나눈다 */
    function nameRows() {
      const [head, tail] = CONFIG.storeName.split(": ");
      if (tail) return [head, tail];
      g.font = pop(40);
      return wrap(g, head, 1);
    }
    function stamp() {
      if (!watermark) return;
      const [x, y] = own ? own.logoAt : [sx + 14, sy + 14], rows = nameRows(), one = CONFIG.storeName.includes(": ");
      appLogo(x, y, 92); // shape-ok: 앱 아이콘 그림(assets/icon-512.png)
      const tx = x + 106;
      if (one) words(rows[0], tx, state.nick ? y + 42 : y + 61, 44, "#FFC93C", 300, "left");
      else rows.forEach((row, i) => words(row, tx, y + 38 + i * 38, 34, "#FFC93C", 300, "left"));
      if (state.nick) words(state.nick, tx, one ? y + 82 : y + 114, one ? 34 : 30, "#FFFFFF", 300, "left");
      g.textAlign = "center";
    }
    /** 끝 카드 — 아이콘·이름·한 줄·주소. 전부 위쪽 4분의 3 안(아래는 앱 단추에 가린다) */
    function ending(t) {
      const bg = pics["bg-stage"], k = Math.min(1, t / 0.22), pop1 = 1 + 0.18 * Math.sin(k * Math.PI);
      if (bg) { const s = Math.max(W / bg.width, H / bg.height); g.drawImage(bg, (W - bg.width * s) / 2, 0, bg.width * s, bg.height * s); }
      const size = 270 * (0.7 + 0.3 * k) * pop1;
      appLogo((W - size) / 2, 462 - size / 2, size); // shape-ok: 앱 아이콘 그림(assets/icon-512.png)
      const rows = nameRows();
      words(rows[0], W / 2, 696, 84, "#FFC93C", W - 110);
      if (rows[1]) words(rows[1], W / 2, 762, 50, "#FFF6D8", W - 110);
      words(__t('나도 더빙하기'), W / 2, 876, 72, "#FFFFFF", W - 110);
      words(CONFIG.shareLinkText, W / 2, 944, 42, "#FFC93C", W - 110);
      Reel.band(g, W, hook, wrap);
    }

    /* 첫 그림을 그린 뒤에 녹화를 연다 — 첫 프레임이 올린 앱의 미리보기 그림이 된다(빈 칸 금지) */
    paintAt(0);
    if (onCanvas) onCanvas(cv, END);
    rec.start(200);
    await new Promise((ok) => {
      const start = clip.my ? wall - early * 1000 : performance.now() + 150;
      const tick = () => {
        const t = Math.max(0, (performance.now() - start) / 1000);
        paintAt(Math.min(t, clip.dur), t - clip.dur);
        if (onProgress) onProgress(Math.min(1, t / END));
        if (t >= END) { ok(); return; }
        requestAnimationFrame(tick);
      };
      tick();
    });
    rec.stop();
    document.removeEventListener("visibilitychange", onHide);
    Object.keys(films).forEach(shutFilm);
    srcs.forEach((s) => { try { s.stop(); } catch (e) { /* 끝남 */ } });
    const blob = await done;
    if (broke) return null;
    if (!blob.size) throw new Error("empty");
    return blob;
  }

  /* 워터마크 없이 — 한 번 낸 판은 공유 창을 닫거나 굽기가 실패해도 다시 받지 않는다. 열쇠 = 마지막 대사의 녹음(다시 녹음하면 새 판) */
  const cleaned = new WeakSet();
  function takeKey(clip, party) {
    const last = clip.lines[clip.lines.length - 1], tk = party.adlib ? party.adlib.audio[last.id] : Party.take(last, 0, party);
    return tk && (tk.original || tk.buffer) || null;
  }
  const paid = (clip, party = P) => { const k = takeKey(clip, party); return !!k && cleaned.has(k); };
  const pay = (clip, party = P) => { const k = takeKey(clip, party); if (k) cleaned.add(k); };

  const native = () => { const p = window.Capacitor && window.Capacitor.Plugins; return p && p.Share && p.Filesystem ? p : null; };
  const fileName = (blob, clip) => `dubparty-${clip.id}.${/mp4/.test(blob.type) ? "mp4" : "webm"}`;
  /* 글 = 장면 이름 + 링크 + 해시태그(받는 쪽 앱이 글을 버려도 영상 끝 카드에 주소가 있다) */
  const shareWords = (clip, link) => `${__t('{0}, 내가 더빙했어. 너도 해 봐! {1}', __t(clip.title), Links.url(link))}\n${CONFIG.shareTags}`;

  /** 앱에서만 — 파일로 쓰고 사진첩에 넣는다 → { uri, kept }. 예전엔 임시 폴더에 쓰고 공유 창만 띄워, 창을 닫으면 폰에 아무것도 안 남았다 */
  async function keep(blob, clip) {
    const plugins = native(), name = fileName(blob, clip);
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(";base64,") + 8));   // 형식 이름에도 쉼표가 있다(codecs=avc1,opus) — 쉼표로 자르면 8바이트짜리 깨진 파일이 나갔다(12-23 실기기)
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    const { uri } = await plugins.Filesystem.writeFile({ path:name, directory:"CACHE", data });
    let kept = false;
    if (plugins.DglGallery) {
      try { await plugins.DglGallery.saveVideo({ uri, name, album: "Dubbing Party" }); kept = true; UI.toast(__t('사진첩에 저장했어요'), 2600); }
      catch (e) { Shop.track("result_fail", { how: "gallery", why: String((e && (e.code || e.message)) || e).slice(0, 40) }); }   // 옛 폰·권한 거절 = 공유 창으로
    }
    return { uri, kept };
  }

  /** 폰 공유 시트(파일 + 글) → 안 되면 내려받기. link = { clip } | { relay } | {} — 받은 사람이 바로 갈 자리
   *  file = 이미 넣어 둔 것(keep) · to = 바로 보낼 앱(Direct.targets 의 한 칸) */
  async function deliver(blob, clip, link = {}, { file: had = null, to = null } = {}) {
    const name = fileName(blob, clip);
    try {
      const file = new File([blob], name, { type: blob.type });
      const text = shareWords(clip, link), plugins = native();
      if (plugins) {
        const { uri, kept } = had || await keep(blob, clip);
        if (to && await Direct.send(to, uri, text)) {
          funnelTrack("result_send", { result: "shared", kept: kept ? 1 : 0, to: to.pkg, direct: 1 });
          await Direct.returned();
          return "shared";
        }
        /* 사진첩 저장과 공유는 따로 센다 — 예전엔 사진첩에 넣으면 공유 창에서 보내도 «saved» 로 뭉개져 퍼지는 고리를 못 쟀다(12-29) */
        try {
          const res = await plugins.Share.share({ title:__t('더빙 파티'), text, files:[uri] });
          funnelTrack("result_send", { result: "shared", kept: kept ? 1 : 0, to: String((res && res.activityType) || "").slice(0, 60) });
          return "shared";
        } catch (e) { funnelTrack("result_send", { result: "closed", kept: kept ? 1 : 0 }); return kept ? "saved" : "cancelled"; }
      }
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: __t('더빙 파티'), text }); return "shared"; }
    } catch (e) { if (e && e.name === "AbortError") return "cancelled"; }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    return "saved";
  }

  /** 웹 공유 창은 방금 누른 손가락이 있어야 열린다 — 굽고 나면 식었다 */
  function needsTap(blob) {
    if (native()) return false;
    try { return !!(navigator.canShare && navigator.canShare({ files: [new File([blob], "a.mp4", { type: blob.type })] })); } catch (e) { return false; }
  }

  return { supported, mime, badMp4, render, keep, deliver, needsTap, paid, pay };
})();
