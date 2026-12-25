"use strict";
/* 더빙 파티 — 배경음·UI 효과음 한 곳. 곡은 둘: 로비(심야 예능 오프닝 빅밴드 스윙) · 쇼(시사·투표·커튼콜 재즈 셔플).
 * ★★ 녹음실(booth)에선 배경음 0 — 소스를 멈추고 버스 게인도 0. 마이크에 배경음이 섞이면 이 게임이 깨진다.
 *    녹음실 효과음도 안 낸다(녹음 단추 소리가 테이크에 들어간다).
 * 시사(premiere)는 클립 목소리·녹음 목소리가 주인공 — 배경음을 DUCK 배율로 깐다.
 * 재생 = Web Audio AudioBufferSourceNode.loop(<audio loop> 는 mp3 패딩으로 틈) · 컨텍스트는 AudioKit.ac() 하나.
 *   안드로이드 앱만 곡을 <audio> 하나로 흘려 듣는다(아래 STREAM).
 * 로컬 무음·배포 유음 = DGL_AUDIO.muted · 앱 밖으로 나가면 audio-env.js 가 컨텍스트째 재운다(DGL_PAUSE 'app').
 * QA 가 읽는 자 = Sound.state() — { screen, track, target, gain(버스 실제 값), playing } */
const Sound = (() => {
  const BGM = 0.3;    // 효과음 대비 약 40%(가이드 §4)
  const SFX = 0.75;
  const DUCK = 0.18;  // 시사 중 배경음 배율 — 목소리를 가리지 않게
  /* 화면 → [곡, 배율] · 곡 null = 배경음 없음 */
  const MOOD = {
    home: ["lobby", 1], clips: ["lobby", 1], roles: ["lobby", 1], handoff: ["lobby", 0.7],
    greenroom: ["lobby", 0.9], popcorn: ["lobby", 0.9],
    "room-menu": ["lobby", 1], "room-lobby": ["lobby", 1], "room-wait": ["lobby", 0.9], "room-vote": ["show", 1],
    booth: [null, 0],
    "my-intro": [null, 0], "my-cut": [null, 0], "my-mark": [null, 0], "my-lines": [null, 0], "my-scene": ["lobby", 0.7],   // 손님 영상 소리를 듣는 화면
    adlib: ["show", DUCK], premiere: ["show", DUCK], vote: ["show", 1], curtain: ["show", 1],
    settings: ["lobby", 0.6], shop: ["lobby", 1], pack: ["lobby", 1], save: ["show", 0.5],
  };
  const FILES = { lobby: "bgm_lobby", show: "bgm_show", tap: "sfx_tap", vote: "sfx_vote", curtain: "sfx_curtain",
    laugh: "sfx_laugh", ovation: "sfx_ovation", awkward: "sfx_awkward" };   // 객석(실제 관객 녹음 · Freesound CC0)
  /* 곡 하나를 풀면 PCM 약 42MB(111초·48kHz·스테레오) — 두 곡을 내내 들고 있으면 85MB 라 램 적은 폰이 웹뷰를 끈다(t-261216-d8hy).
   * 그래서 **지금 화면의 곡 하나만** 든다. 녹음실은 0. 효과음은 짧아서 계속 든다. 안드로이드 14+ 는 앞 화면 메모리 경고를 안 줘 «경고 오면 놓기»로는 못 막는다. */
  const TRACKS = ["lobby", "show"];
  /* ★ 안드로이드 앱 = 곡을 풀지 않고 <audio> 로 흘린다(t-261216-d8hy 재발 · 1.0.18 녹음실 · 켠 지 16초).
   * 버퍼는 놓아도 수거 전까지 남는다 — 홈에서 녹음실로 넘어간 순간 렌더러 131MB 중 41MB 가 이미 안 트는 로비 곡이었다(헤드리스 실측).
   * iOS 는 <audio> 크기를 못 바꾸니(배경음 배율이 안 먹는다) 버퍼 그대로. */
  const STREAM = !!(window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === "android");
  let el = null, fade = 0;
  const buf = {};
  let bus = null, sfxBus = null;
  let cur = null;   // { name, src }
  let screen = null;
  let wanted = null;   // 지금 화면이 트는 곡(없으면 null)
  let target = 0;
  let unlocked = false;

  /* 설정 화면의 소리 크기(0~1) — 배경음·효과음 버스에 곱한다 */
  const vol = (k) => { const v = state && state.settings ? +state.settings[k] : 1; return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1; };
  const muted = () => (window.DGL_AUDIO ? window.DGL_AUDIO.muted(localStorage.getItem("dgl_mute") === "1") : false);

  function load(name) {
    if (!buf[name]) {
      const p = buf[name] = fetch(`assets/audio/${FILES[name]}.mp3`)
        .then((r) => r.arrayBuffer())
        .then((ab) => new Promise((ok, no) => AudioKit.ac().decodeAudioData(ab, ok, no)))
        .catch(() => null);
      if (TRACKS.includes(name)) p.then(() => { if ((STREAM || wanted !== name) && buf[name] === p) delete buf[name]; });   // 잠깐 빌려 쓴 곡(내 장면 배경음)·푸는 사이 떠난 화면의 곡
    }
    return buf[name];
  }
  function dropTracks() {
    for (const n of TRACKS) if (n !== wanted) delete buf[n];
  }

  function buses() {
    if (bus) return;
    const c = AudioKit.ac();
    bus = c.createGain();
    bus.gain.value = 0;
    bus.connect(c.destination);
    sfxBus = c.createGain();
    sfxBus.gain.value = SFX * vol("sfx");
    sfxBus.connect(c.destination);
  }

  /** 버스 게인을 v 로 — 녹음실은 즉시 0(페이드 없이), 나머지는 짧게 미끄러진다 */
  function level(v, hard) {
    v *= vol("bgm");
    target = v;
    if (STREAM) return slide(v, hard);
    if (!bus) return;
    const g = bus.gain, t = AudioKit.ac().currentTime;
    g.cancelScheduledValues(t);
    if (hard) g.setValueAtTime(v, t);
    else { g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + 0.6); }
  }

  /** <audio> 크기를 v 로 — 버스 게인과 같은 0.6초 */
  function slide(v, hard) {
    clearInterval(fade);
    if (!el) return;
    if (hard) { el.volume = v; return; }
    const from = el.volume, t0 = performance.now();
    fade = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / 600);
      el.volume = from + (v - from) * k;
      if (k === 1) clearInterval(fade);
    }, 40);
  }

  /** 곡을 흘려 튼다 — 요소는 하나만 만들어 주소만 바꾼다 */
  function streamTrack(name, delay) {
    const mine = cur = { name };
    if (!el) { el = new Audio(); el.loop = true; el.volume = 0; }
    setTimeout(() => {
      if (cur !== mine) return;
      el.src = `assets/audio/${FILES[name]}.mp3`;
      el.play().catch(() => {});   // 막히면 다음 화면에서 다시(startTrack)
    }, delay * 1000);
  }

  function stopTrack() {
    if (!cur) return;
    if (STREAM) {
      cur = null;
      el.pause();
      el.removeAttribute("src");   // 디코더까지 놓는다
      el.load();
      return;
    }
    try { cur.src.stop(); } catch (e) { /* 이미 멈춤 */ }
    cur.src.disconnect();
    cur = null;
  }

  async function startTrack(name, delay = 0) {
    if (cur && cur.name === name) {
      if (STREAM && el.paused && el.src && !muted()) el.play().catch(() => {});   // 전화·다른 앱이 멈춘 곡
      return;
    }
    stopTrack();
    if (muted()) return;
    if (STREAM) return streamTrack(name, delay);
    const c = AudioKit.ac(), due = c.currentTime + delay;
    const b = await load(name);
    if (!b || wanted !== name || (cur && cur.name === name) || muted()) return;
    const src = c.createBufferSource();
    src.buffer = b;
    src.loop = true;
    src.connect(bus);
    src.start(Math.max(c.currentTime, due));
    cur = { name, src };
  }

  /** 화면이 바뀔 때마다(UI.show) */
  function onScreen(name) {
    const prev = screen;
    screen = name;
    const own = name === "premiere" && P && P.clip && P.clip.my;   // 내 장면 시사 = 영상의 제 소리만(배경음은 켠 장면만 clip.bed 에 들어 있다)
    const [track, mul] = own ? [null, 0] : MOOD[name] || ["lobby", 1];
    wanted = track;
    dropTracks();
    if (!track) { level(0, true); stopTrack(); return; }   // 녹음실 — 소스째 끊는다
    if (!unlocked) { target = BGM * mul; return; }
    buses();
    if (name === "curtain" && prev !== "curtain" && prev !== "save") {
      /* 커튼콜 = 팡파르 먼저, 쇼 곡은 팡파르 꼬리에 들어온다 */
      sfx("curtain");
      level(0, true);
      stopTrack();
      startTrack(track, 2.6);
      setTimeout(() => { if (screen === "curtain") level(BGM * mul); }, 2400);
      return;
    }
    startTrack(track);
    level(BGM * mul);
  }

  async function sfx(name) {
    if (!unlocked || screen === "booth" || muted()) return;
    buses();
    const b = await load(name);
    if (!b || screen === "booth") return;
    const c = AudioKit.ac();
    const src = c.createBufferSource();
    src.buffer = b;
    /* 객석 소리는 되풀이되는 내 목소리·팡파르와 겹친다 — 목소리를 덮지 않게 낮춘다 */
    const g = c.createGain();
    g.gain.value = { laugh: 0.6, ovation: 0.55, awkward: 0.7 }[name] || 1;
    src.connect(g);
    g.connect(sfxBus);
    src.start();
  }

  /** 단추 소리 — 투표 고르기는 따로, 녹음실은 무음 */
  function tap(act) {
    if (screen === "vote" && act === "pick") sfx("vote");
    else sfx("tap");
  }

  /* 브라우저는 첫 손길 전에 소리를 못 낸다 — 첫 터치에 컨텍스트를 깨우고 지금 화면 곡을 건다 */
  function unlock() {
    if (unlocked) { AudioKit.ac(); return; }
    unlocked = true;
    AudioKit.ac();
    buses();
    load("tap");
    if (screen) onScreen(screen);
  }
  // Capacitor Android WebView는 터치 전에도 재생 가능하다. 막힌 환경은 첫 터치에 재개.
  if (window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === "android") unlock();
  window.addEventListener("pointerdown", unlock, { capture: true, once: true });
  window.addEventListener("keydown", unlock, { capture: true, once: true });

  function snapshot() {
    return { screen, track: cur ? cur.name : null, target: +target.toFixed(3), gain: STREAM ? (el ? +el.volume.toFixed(3) : 0) : bus ? +bus.gain.value.toFixed(3) : 0, playing: STREAM ? !!(cur && !el.paused) : !!cur };
  }

  /** 설정에서 크기를 바꿨다 — 지금 화면 배율로 다시 건다 */
  function volumes() {
    if (sfxBus) sfxBus.gain.value = SFX * vol("sfx");
    const [track, mul] = MOOD[screen] || ["lobby", 1];
    if (track && unlocked) level(BGM * mul);
  }

  return { onScreen, tap, sfx, load, state: snapshot, volumes };
})();
