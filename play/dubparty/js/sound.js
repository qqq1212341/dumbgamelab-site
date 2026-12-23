"use strict";
/* 더빙 파티 — 배경음·UI 효과음 한 곳. 곡은 둘: 로비(심야 예능 오프닝 빅밴드 스윙) · 쇼(시사·투표·커튼콜 재즈 셔플).
 * ★★ 녹음실(booth)에선 배경음 0 — 소스를 멈추고 버스 게인도 0. 마이크에 배경음이 섞이면 이 게임이 깨진다.
 *    녹음실 효과음도 안 낸다(녹음 단추 소리가 테이크에 들어간다).
 * 시사(premiere)는 클립 목소리·녹음 목소리가 주인공 — 배경음을 DUCK 배율로 깐다.
 * 재생 = Web Audio AudioBufferSourceNode.loop(<audio loop> 는 mp3 패딩으로 틈) · 컨텍스트는 AudioKit.ac() 하나.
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
    adlib: ["show", DUCK], premiere: ["show", DUCK], vote: ["show", 1], curtain: ["show", 1],
    settings: ["lobby", 0.6], shop: ["lobby", 1], pack: ["lobby", 1], save: ["show", 0.5],
  };
  const FILES = { lobby: "bgm_lobby", show: "bgm_show", tap: "sfx_tap", vote: "sfx_vote", curtain: "sfx_curtain",
    laugh: "sfx_laugh", ovation: "sfx_ovation", awkward: "sfx_awkward" };   // 객석(실제 관객 녹음 · Freesound CC0)
  const buf = {};
  let bus = null, sfxBus = null;
  let cur = null;   // { name, src }
  let screen = null;
  let target = 0;
  let unlocked = false;

  /* 설정 화면의 소리 크기(0~1) — 배경음·효과음 버스에 곱한다 */
  const vol = (k) => { const v = state && state.settings ? +state.settings[k] : 1; return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1; };
  const muted = () => (window.DGL_AUDIO ? window.DGL_AUDIO.muted(localStorage.getItem("dgl_mute") === "1") : false);

  function load(name) {
    if (!buf[name]) {
      buf[name] = fetch(`assets/audio/${FILES[name]}.mp3`)
        .then((r) => r.arrayBuffer())
        .then((ab) => new Promise((ok, no) => AudioKit.ac().decodeAudioData(ab, ok, no)))
        .catch(() => null);
    }
    return buf[name];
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
    if (!bus) return;
    const g = bus.gain, t = AudioKit.ac().currentTime;
    g.cancelScheduledValues(t);
    if (hard) g.setValueAtTime(v, t);
    else { g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + 0.6); }
  }

  function stopTrack() {
    if (!cur) return;
    try { cur.src.stop(); } catch (e) { /* 이미 멈춤 */ }
    cur = null;
  }

  async function startTrack(name, delay = 0) {
    if (cur && cur.name === name) return;
    stopTrack();
    const want = name;
    const b = await load(name);
    const m = MOOD[screen] || [null];
    if (!b || m[0] !== want || (cur && cur.name === want) || muted()) return;
    const c = AudioKit.ac();
    const src = c.createBufferSource();
    src.buffer = b;
    src.loop = true;
    src.connect(bus);
    src.start(c.currentTime + delay);
    cur = { name, src };
  }

  /** 화면이 바뀔 때마다(UI.show) */
  function onScreen(name) {
    const prev = screen;
    screen = name;
    const [track, mul] = MOOD[name] || ["lobby", 1];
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
    ["lobby", "show", "tap"].forEach(load);
    if (screen) onScreen(screen);
  }
  // Capacitor Android WebView는 터치 전에도 재생 가능하다. 막힌 환경은 첫 터치에 재개.
  if (window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === "android") unlock();
  window.addEventListener("pointerdown", unlock, { capture: true, once: true });
  window.addEventListener("keydown", unlock, { capture: true, once: true });

  function snapshot() {
    return { screen, track: cur ? cur.name : null, target: +target.toFixed(3), gain: bus ? +bus.gain.value.toFixed(3) : 0, playing: !!cur };
  }

  /** 설정에서 크기를 바꿨다 — 지금 화면 배율로 다시 건다 */
  function volumes() {
    if (sfxBus) sfxBus.gain.value = SFX * vol("sfx");
    const [track, mul] = MOOD[screen] || ["lobby", 1];
    if (track && unlocked) level(BGM * mul);
  }

  return { onScreen, tap, sfx, load, state: snapshot, volumes };
})();
