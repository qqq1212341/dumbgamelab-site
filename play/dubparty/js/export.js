"use strict";
/* 더빙 파티 — 결과 영상 저장. 장면 컷 + 우리 목소리(막 하나) + 자막을 캔버스로 다시 돌려 MediaRecorder 로 굽는다(실시간 = 클립 길이).
 * 무료 = 장면 위 로고(앱 이름 + 내 이름) + 끝 카드 · 로고 빼기(보상형 clean_save · 젬) = 끝 카드만 · 프리미엄 = 아무것도 없음(SOT §7 ③).
 * 로고는 장면 그림 위에 얹는다 — 아래·오른쪽 끝은 틱톡·릴스·쇼츠 단추에 가리고 잘라 낼 수 있다(옛 22px 주소는 아무도 못 봤다).
 * 소리는 스피커로 안 내고 MediaStreamDestination 으로만 보낸다(굽는 동안 조용). 그림은 전부 assets/img 파일(장면 컷·전구 테·간판). */
const Export = (() => {
  const W = 720, H = 1280, CARD = 1.5;   // CARD = 끝 카드 초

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

  function mime() {
    if (Fell.count() >= 2) for (const m of ["video/webm;codecs=vp8,opus", "video/webm"]) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m;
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

  /** 굽기 → Blob. party = 구울 판(보내기를 누른 순간의 판) · watermark = 장면 위 로고 · card = 끝 카드 · onProgress(0~1) */
  async function render(job) {
    const hide = () => { if (document.hidden) Fell.mark(0); };
    Fell.mark(document.hidden ? 0 : 1);
    document.addEventListener("visibilitychange", hide);
    let release = () => {};
    try { return await bake(job, (fn) => { release = fn; }); }
    finally { document.removeEventListener("visibilitychange", hide); Fell.mark(0); release(); }
  }

  async function bake({ clip, party = P, act = 0, watermark = true, card = true, onProgress }, onRelease) {
    /* 굽는 십몇 초 사이 방장이 «방으로»를 누르면 폴링 sync 가 P 를 배역이 빈 새 판으로 바꾼다 — 여기서는 P 를 읽지 않는다(오류 72b313a4 재발) */
    const adlib = party.adlib;
    const recording = line => adlib ? adlib.audio[line.id] : Party.take(line, act, party);
    const names = [...new Set(clip.cuts.flatMap((c) => Scene.lipImages(c.img))), "frame", "bg-stage", ...party.players.map(faceOf), ...Audience.laughs.map((n) => "aud-" + n)];
    const pics = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await img(n)])));
    const logo = watermark || card ? await pull("assets/icon-512.png") : null;
    /* 움직이는 컷 영상 — 실시간으로 굽기 때문에 컷이 바뀔 때 감고 틀어 두면 그대로 그려진다.
     * 램 적은 폰·메모리 경고 뒤·굽다 죽은 폰·네이티브 크래시로 꺼졌던 폰(FELL)은 그림(입 여닫이)만 — 디코더 넷이 인코더와 한꺼번에 돈다. 손님 영상은 영상이 곧 장면이라 그대로 */
    const films = {};
    const failed = Fell.count() > 0;
    const still = () => !clip.my && (LOW_MEM || FELL || failed);
    // 지금 컷과 다음에 쓸 영상만 열어 디코더를 둘 이하로 유지한다.
    const openFilm = (n) => films[n] ? null : new Promise((ok) => {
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
      return Promise.all(want.map(openFilm));
    };
    onRelease(() => Object.keys(films).forEach(shutFilm));
    await keepFilms(0);
    if (clip.my && films[clip.id] && !films[clip.id].videoWidth) shutFilm(clip.id);
    let filmKey = "", filmCut = null;
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    const c = AudioKit.ac();
    const dest = c.createMediaStreamDestination();
    const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]);
    const type = mime();
    const rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 2500000 } : undefined);
    const chunks = [];
    rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise((ok) => { rec.onstop = () => ok(new Blob(chunks, { type: rec.mimeType || type || "video/webm" })); });

    /* 끝에 객석 웃음 2.2초 — 영상만 퍼져도 «여기서 웃는 거다»가 남는다. 말이 없는 판·이어 더빙은 없이 끝난다 */
    const last = clip.lines[clip.lines.length - 1], lastTake = recording(last);
    const laugh = !adlib && lastTake && AudioKit.voiceSpan(lastTake.buffer) ? await Sound.load("laugh") : null;
    const TAIL = laugh ? 2.2 : 0.3, END = clip.dur + TAIL + (card ? CARD : 0);
    /* 앱을 내리면 그리기만 멈추고 녹화 시계는 간다 — 그림이 얼어붙은 영상이 된다. 그런 판은 버리고(null) 다시 굽는다 */
    let broke = document.hidden;
    const onHide = () => { if (document.hidden) broke = true; };
    document.addEventListener("visibilitychange", onHide);
    const early = clip.my ? await ExportMy.roll(films[clip.id], clip.cuts[0].from) : 0;
    const t0 = clip.my ? c.currentTime - early : c.currentTime + 0.15, wall = performance.now();
    const srcs = [];
    for (const line of clip.lines) {
      const tk = recording(line);
      if (!tk || !tk.buffer) continue;
      const s = c.createBufferSource();
      s.buffer = tk.buffer;
      s.connect(dest);
      const at = tk.recAt - CONFIG.latency;
      begin(s, at);
      srcs.push(s);
    }
    if (clip.my) { const s = c.createBufferSource(); s.buffer = clip.bed; s.connect(dest); begin(s, 0); srcs.push(s); }   // 대사 구간만 지운 원래 소리
    /** 장면 시각 at 에 소리 시작 — 앞이 이미 지났으면 그만큼 잘라 낸다 */
    function begin(s, at) {
      const when = t0 + Math.max(0, at), late = Math.max(0, c.currentTime - when);
      s.start(when + late, Math.max(0, -at) + late);
    }
    if (/webm/.test(type)) { const s = c.createConstantSource(); s.offset.value = 0; s.connect(dest); s.start(); srcs.push(s); }   // webm 은 소리가 한 번도 안 흐르면 그림까지 안 적는다(빈 파일) — 무음을 흘린다
    if (laugh) { const s = c.createBufferSource(); s.buffer = laugh; s.connect(dest); s.start(Math.max(c.currentTime, t0 + clip.dur - 0.15)); srcs.push(s); }
    rec.start(200);

    const sw = W - 120, sh = Math.round(sw * 2 / 3), sx = 60, sy = 340;
    let puff = 0;
    const own = clip.my && ExportMy.painter({ g, W, H, clip, film: films[clip.id], faceOf: (p) => pics[faceOf(p)], pop, wrap, recording, act, party });
    const paintAt = (t, over = 0) => {
      if (card && over >= TAIL) return ending(over - TAIL);
      if (own) { own(t); laughing(over); stamp(); return; }
      const bg = pics["bg-stage"];
      if (bg) { const s = Math.max(W / bg.width, H / bg.height); g.drawImage(bg, (W - bg.width * s) / 2, 0, bg.width * s, bg.height * s); }
      const line = over > 0.15 && laugh ? null : clip.lines.filter((l) => t >= l.start - 0.1 && t <= l.end + 0.2).pop();   // 겹치면 다음 대사가 이긴다
      const tk = line && recording(line);
      const v = tk && tk.buffer ? Scene.loud(tk.buffer, t - (tk.recAt - CONFIG.latency)) : 0;
      const now = Scene.cutOf(clip, t);
      if (now !== filmCut || (still() && Object.keys(films).length)) { filmCut = now; keepFilms(t); }
      const fv = now.vid && films[now.vid];
      if (fv && filmKey !== `${now.vid}@${now.t}`) { filmKey = `${now.vid}@${now.t}`; fv.currentTime = Math.max(0, t - now.t); fv.play().catch(() => {}); }
      const pic = pics[Scene.mouthAt(now.img, t, v)];
      const cut = fv && fv.readyState >= 2 ? fv : pic;
      if (cut) {
        const since = t - Math.max(...clip.cuts.filter((c) => c.t <= t).map((c) => c.t), 0);
        const cw = cut.videoWidth || cut.width, ch = cut.videoHeight || cut.height;
        const s = Math.max(sw / cw, sh / ch) * (fv ? 1 : 1 + Math.min(since, 4) * 0.025);   // 그림 컷은 카메라가 천천히 다가간다(영상 컷은 그대로)
        g.save();
        g.beginPath(); g.rect(sx, sy, sw, sh); g.clip(); // shape-ok: 장면 칸 자르기(그림을 칸에 맞춤)
        g.drawImage(cut, sx + (sw - cw * s) / 2, sy + (sh - ch * s) / 2, cw * s, ch * s);
        g.restore();
      }
      /* 전구 테 그림 — 화면의 .marquee 와 같은 여백(가로 9.6% · 세로 9.4%) */
      if (pics.frame) { const fw = sw / (1 - 0.192), fh = fw * 2 / 3; g.drawImage(pics.frame, sx - fw * 0.096, sy - fh * 0.094 * 1.5, fw, fh); }
      g.textAlign = "center";
      g.fillStyle = "#FFC93C";
      g.font = pop(64);
      g.fillText(__t(clip.title), W / 2, 240, W - 80);   // 캔버스엔 DOM 번역 층이 없다 — 외국어 영상에 한국어 제목·자막이 굽혔다(12-26)
      if (adlib) {
        g.font = pop(48);
        g.fillText(adlib.names[Number(t >= adlib.split)], W / 2, 145, W - 80);
        if (adlib.duel) g.fillText(__t('A vs B, 어느 쪽이 더 웃겨?'), W / 2, 850, W - 80);
      }
      if (line) {
        const p = !adlib && !(party.partners && party.partners[line.id]) && party.players[Party.speaker(line, act, party)];
        /* 말한 사람 얼굴 — 장면 아래 모서리에 걸친다(배역 순서대로 왼쪽·오른쪽). 목소리 크기만큼 커진다 */
        const face = p && pics[faceOf(p)];
        puff += (v - puff) * 0.35;
        const right = clip.roles.findIndex((r) => r.id === line.role) % 2 === 1;
        const size = 240 * (1 + puff * 0.22), cx = right ? sx + sw - 90 : sx + 90, cy = sy + sh + 20;
        if (face) g.drawImage(face, cx - size / 2, cy - size / 2, size, size);
        if (p) {
          g.textAlign = right ? "right" : "left";
          g.fillStyle = "#FFC93C";
          g.font = pop(40);
          g.fillText(p.name, right ? cx - 150 : cx + 150, sy + sh + 85);
          g.textAlign = "center";
          /* 녹음 파형 — 지금 이 사람 목소리(최근 0.9초)를 막대로. «그림 넘기기»가 아니라 «친구가 더빙 중»으로 읽히게(12-10 판정자 지적) */
          if (tk && tk.buffer) {
            const at = t - (tk.recAt - CONFIG.latency), n = 18, bw = 9, gap = 5, base = sy + sh + 128;
            g.fillStyle = "#FF5A6E";
            for (let k = 0; k < n; k++) {
              const lv = Scene.loud(tk.buffer, at - (n - 1 - k) * 0.05);
              const bh = 6 + lv * 44;
              const bx = right ? cx - 150 - (k + 1) * (bw + gap) + gap : cx + 150 + k * (bw + gap);
              g.fillRect(bx, base - bh / 2, bw, bh); // shape-ok: 목소리 데이터 막대(파형 표시)
            }
          }
        }
        g.fillStyle = "#FFF6D8";
        g.font = pop(66);
        const rows = wrap(g, __t(line.text), W - 150), wide = Math.max(...rows.map((x) => g.measureText(x).width));
        if (wide > W - 90) g.font = pop(Math.floor(66 * (W - 90) / wide));   // 긴 말(영어·스페인어)은 두 줄에 맞게 줄인다
        rows.forEach((row, i) => g.fillText(row, W / 2, sy + sh + 235 + i * 84));
      }
      laughing(over);
      stamp();
    };
    function laughing(over) {
      if (laugh && over > 0) {
        const pic = pics["aud-" + Audience.laughs[Math.floor(over / 0.17) % 2]], aw = W - 88, ah = aw / 3, ay = sy + sh + 100;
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
      if (one) words(rows[0], tx, state.nick ? y + 42 : y + 61, 44, "#FFC93C", 330, "left");
      else rows.forEach((row, i) => words(row, tx, y + 38 + i * 38, 34, "#FFC93C", 330, "left"));
      if (state.nick) words(state.nick, tx, one ? y + 82 : y + 114, one ? 34 : 30, "#FFFFFF", 330, "left");
      g.textAlign = "center";
    }
    /** 끝 카드 — 아이콘·이름·한 줄·주소. 전부 위쪽 4분의 3 안(아래는 앱 단추에 가린다) */
    function ending(t) {
      const bg = pics["bg-stage"], k = Math.min(1, t / 0.22), pop1 = 1 + 0.18 * Math.sin(k * Math.PI);
      if (bg) { const s = Math.max(W / bg.width, H / bg.height); g.drawImage(bg, (W - bg.width * s) / 2, 0, bg.width * s, bg.height * s); }
      const size = 270 * (0.7 + 0.3 * k) * pop1;
      appLogo((W - size) / 2, 350 - size / 2, size); // shape-ok: 앱 아이콘 그림(assets/icon-512.png)
      const rows = nameRows();
      words(rows[0], W / 2, 590, 84, "#FFC93C", W - 110);
      if (rows[1]) words(rows[1], W / 2, 660, 50, "#FFF6D8", W - 110);
      words(__t('나도 더빙하기'), W / 2, 800, 72, "#FFFFFF", W - 110);
      words(CONFIG.shareLinkText, W / 2, 872, 42, "#FFC93C", W - 110);
    }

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

  /** 폰 공유 시트(파일 + 글) → 안 되면 내려받기. link = { clip } | { relay } | {} — 받은 사람이 바로 갈 자리 */
  async function deliver(blob, clip, link = {}) {
    const ext = /mp4/.test(blob.type) ? "mp4" : "webm";
    const name = `dubparty-${clip.id}.${ext}`;
    try {
      const file = new File([blob], name, { type: blob.type });
      /* 글 = 장면 이름 + 링크(받는 쪽 앱이 글을 버려도 영상 끝 카드에 주소가 있다) */
      const text = __t('{0}, 내가 더빙했어. 너도 해 봐! {1}', __t(clip.title), Links.url(link));
      const plugins = window.Capacitor && window.Capacitor.Plugins;
      if (plugins && plugins.Share && plugins.Filesystem) {
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(";base64,") + 8));   // 형식 이름에도 쉼표가 있다(codecs=avc1,opus) — 쉼표로 자르면 8바이트짜리 깨진 파일이 나갔다(12-23 실기기)
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        const { uri } = await plugins.Filesystem.writeFile({ path:name, directory:"CACHE", data });
        /* «영상 저장» = 사진첩에 넣는다 — 예전엔 임시 폴더에 쓰고 공유 창만 띄워, 창을 닫으면 폰에 아무것도 안 남았다. 넣은 뒤 공유 창도 이어서 띄운다 */
        let kept = false;
        if (plugins.DglGallery) {
          try { await plugins.DglGallery.saveVideo({ uri, name, album: "Dubbing Party" }); kept = true; UI.toast(__t('사진첩에 저장했어요'), 2600); }
          catch (e) { Shop.track("result_fail", { how: "gallery", why: String((e && (e.code || e.message)) || e).slice(0, 40) }); }   // 옛 폰·권한 거절 = 공유 창으로
        }
        try {
          await plugins.Share.share({ title:__t('더빙 파티'), text, files:[uri] });
          return kept ? "saved" : "shared";
        } catch (e) { return kept ? "saved" : "cancelled"; }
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
    const p = window.Capacitor && window.Capacitor.Plugins;
    if (p && p.Share && p.Filesystem) return false;
    try { return !!(navigator.canShare && navigator.canShare({ files: [new File([blob], "a.mp4", { type: blob.type })] })); } catch (e) { return false; }
  }

  return { supported, mime, render, deliver, needsTap, paid, pay };
})();

/* 보내기 — 결과 화면의 큰 단추. 누르면 바로 굽고(로고판) 공유 창까지 이어진다. 다 보낸 자리에 «다시 보내기»·초대 보상·로고 빼기가 선다.
 * 웹은 굽는 동안 누름이 식어 공유 창이 안 열린다 — 다 구운 뒤 «보내기»를 한 번 더 누르게 세운다. */
Object.assign(Screens, {
  /** kind = 어느 결과 화면에서 왔나(계측) */
  sendKind: (p = P) => (p.relay ? "relay" : p.adlib ? "adlib" : p.clip && p.clip.my ? "my" : p.mode === "room" ? "room" : p.quick ? "quick" : "show"),
  /** 결과 화면이 떴다 — 판마다 한 번 */
  sendShown() { if (!P || P.sendSeen) return; P.sendSeen = true; funnelTrack("result_share", { step: "shown", kind: Screens.sendKind() }); },

  send() {
    const clip = P.adlib ? P.adlib.movie : P.clip, kind = Screens.sendKind();
    funnelTrack("result_share", { step: "tap", kind });
    const prem = Shop.premium();
    Screens.save({ watermark: !prem && !Export.paid(clip), how: prem ? "premium" : Export.paid(clip) ? "paid" : "free" });
  },

  /** auto = 들어오자마자 구울 판 { watermark, how } · 없으면 로고 빼는 값 고르기.
   *  party = 이 화면이 보내는 판 — 방에서는 굽는 사이 P 가 다음 판으로 바뀌어도 방금 본 판을 끝까지 굽고 보낸다 */
  save(auto = null, party = { ...P }) {
    const clip = party.adlib ? party.adlib.movie : party.clip, kind = Screens.sendKind(party);
    const link = party.relay ? { relay: party.relayCode, clip: clip.id } : !clip.my && !party.adlib ? { clip: clip.id } : party.adlib ? { clip: party.adlib.original.id } : {};
    const home = () => {
      if (party.mode === "room" && P && P.round !== party.round) return RoomPlay.rejoin();   // 그새 방이 다음 판으로 갔다
      return P.relay ? P.relay() : P.adlib ? Adlib.result() : Screens.curtain();
    };
    const btn = (act, text, color, icon, extra = "") => `<button class="btn btn-${color}" data-act="${act}" ${extra}>${UI.icon(icon)}<span>${UI.esc(text)}</span></button>`;
    const canClean = () => !Shop.premium() && !Export.paid(clip, party);
    let busy = false, made = null;   // busy = 광고 기다림·굽기 중 · made = 다 구운 { blob, how, watermark }
    const pick = () => canClean()
      ? (ADS.ready() ? btn("cleanAd", __t('광고 보고 로고 빼기'), "gold", "ad") : "") + btn("cleanGem", `${SHOP.cost.clean} · ${__t('영상 위 로고 빼기')}`, "blue", "gem", state.gems >= SHOP.cost.clean ? "" : 'aria-disabled="true" data-why="gems"')
      : btn("make", __t('보내기'), "gold", "share");
    UI.show("save", `${UI.plaque(__t('보내기'))}
      <div class="body center">
        ${UI.marquee(`<img class="scene" src="${IMG(clip.cuts[0].img)}" alt="">
          <div class="scene-cap"><b>${UI.esc(__t(clip.title))}</b><span class="chip">${UI.icon("clock")}0:${String(Math.round(clip.dur)).padStart(2, "0")}</span></div>`, "sm")}
        <div class="save-col" id="saveCol" ${auto ? "hidden" : ""}>${auto ? "" : pick()}</div>
        <div class="save-prog" id="saveProg" ${auto ? "" : "hidden"}><div class="bar"><i id="saveFill" style="width:0%"></i></div><b id="savePct">0%</b></div>
      </div>
      <footer class="foot"><button class="btn btn-ghost" data-act="back" id="saveBack">${party.relay || party.adlib ? __t('뒤로') : __t('커튼콜')}</button></footer>`, {
      back: () => { if (!busy) home(); },
      make: () => go(false, Shop.premium() ? "premium" : "paid"),
      /* 광고는 늦게 뜰 수 있다 — 기다리는 동안 다른 단추는 안 먹고, 그새 화면을 떠났으면 굽지 않는다(2026-12-13 오류 f2d3bbbd) */
      cleanAd: async () => {
        if (busy || !can()) return;
        busy = true;
        const ok = await ADS.rewarded("clean_save");
        busy = false;
        if (ok) { Export.pay(clip, party); go(false, "ad"); }
      },
      cleanGem: () => { if (!busy && can() && Shop.spend(SHOP.cost.clean, "clean_save")) { Export.pay(clip, party); go(false, "gems"); } },
      resend: () => { if (made && !busy) hand(); },
      clean: () => { if (!busy) Screens.save(null, party); },
      invite: () => Invite.open(),
    });
    const screen0 = UI.token(), col = document.getElementById("saveCol"), bar = document.getElementById("saveProg"), back = document.getElementById("saveBack");
    if (auto) { if (can()) go(auto.watermark, auto.how); else home(); }

    /** 못 만드는 기기면 값을 받기 전에 말한다 */
    function can() { if (Export.supported()) return true; UI.toast(__t('이 기기에선 영상을 못 만들어요')); return false; }
    /** 다 구운 자리 — 큰 단추 하나(보내기) + 초대 보상 한 줄 + 로고 빼기 */
    function ready(sent) {
      const gems = Invite.nextGems();
      col.innerHTML = btn("resend", sent ? __t('다시 보내기') : __t('보내기'), "gold", "share")
        + (gems ? `<button class="send-line" data-act="invite">${UI.icon("gem")}<span>${UI.esc(__t('친구가 들어와 놀면 젬 +{0}', gems))}</span>${UI.icon("next")}</button>` : "")
        + (made.watermark ? `<button class="send-line" data-act="clean">${UI.icon("ad")}<span>${UI.esc(__t('영상 위 로고 빼기'))}</span>${UI.icon("next")}</button>` : "");
      col.hidden = false; bar.hidden = true;
      back.removeAttribute("aria-disabled");
    }
    async function go(watermark, how) {
      if (busy || UI.token() !== screen0 || !can()) return;
      busy = true;
      const here = UI.token();
      col.hidden = true; bar.hidden = false;
      back.setAttribute("aria-disabled", "true");
      const fill = document.getElementById("saveFill"), pct = document.getElementById("savePct");
      const onProgress = (v) => { if (UI.token() === here) { fill.style.width = `${Math.round(v * 100)}%`; pct.textContent = `${Math.round(v * 100)}%`; } };
      let blob = null;
      try {
        for (let k = 0; k < 3 && !blob; k++) {
          while (document.hidden) await new Promise((ok) => document.addEventListener("visibilitychange", ok, { once: true }));
          blob = await Export.render({ clip, party, watermark, card: !Shop.premium(), onProgress });
        }
      } catch (e) { Shop.track("result_fail", { how, why: String((e && (e.name || e.message)) || e).slice(0, 40) }); }
      busy = false;
      if (!blob) {   // 못 구웠다 — 잠긴 화면에 가두지 않고 같은 자리에서 다시(낸 값은 그대로 산다)
        if (UI.token() !== here) return;
        col.innerHTML = btn("retry", __t('다시 시도'), "gold", "retry");
        col.firstElementChild.addEventListener("click", () => go(watermark, how), { once: true });
        col.hidden = false; bar.hidden = true; back.removeAttribute("aria-disabled");
        UI.toast(__t('영상을 못 만들었어요. 다시 눌러 주세요'), 2600);
        return;
      }
      made = { blob, how, watermark };
      Shop.track("result_save", { how, watermark: watermark ? 1 : 0, bytes: blob.size });
      window.__dpExport = { size: blob.size, type: blob.type, watermark, blob };   // 자율 QA 가 읽는다
      if (UI.token() !== here) return;
      if (Export.needsTap(blob)) return ready(false);
      await hand();
    }
    async function hand() {
      const here = UI.token();
      busy = true;
      const r = await Export.deliver(made.blob, clip, link);
      busy = false;
      funnelTrack("result_share", { step: "done", kind, result: r, how: made.how });
      if (party.adlib && !party.relay) funnelTrack("adlib_share", { result: r, mode: party.mode });
      if (clip.my) funnelTrack("myclip_save", { result: r });
      if (UI.token() !== here) return;
      UI.toast(r === "shared" ? __t('공유했어요') : r === "saved" ? __t('저장했어요') : __t('저장을 멈췄어요'));
      ready(r !== "cancelled");
    }
  },
});
