"use strict";
/* 소리 환경 판정 (web-capacitor 공용 드롭인 · 의존성 0)
 *
 * ★★ 이 파일이 «로컬은 무음 · 배포는 유음» 의 SOT 다 (2026-08-30 사장님 지시:
 *    "내 컴퓨터 소리 키고 싶은데 게임들이 로컬에서 소리 뜨는 게 짜증난다 —
 *     글로벌로 끄고 배포 시에는 켜라").
 *
 * 소리를 내는 진입점은 **전부** 이 판정을 거친다 — splash.js(스튜디오 스플래시) ·
 * sound.js(바닐라 게임) · base 엔진 `render/audio.ts`. 한 곳이라도 빠지면
 * "음소거인데 스플래시만 소리남" 류의 구멍이 그대로 재발한다.
 * 게이트 = `core/tools/check-audio-env.mjs`
 *
 * ★ 그리고 **로컬에서는 안 물어본 코드까지 막는다**(아래 `hardMute`) — 스피커로 가는
 *   연결 자체를 끊는다. 배선을 빠뜨린 새 게임도 로컬에서는 조용하다.
 *
 * ── ★ 왜 «포트가 있어야 로컬» 인가 (이게 이 파일에서 제일 중요한 줄이다) ─────────
 * Capacitor 네이티브 웹뷰는 **localhost 로 서빙된다**(iOS `capacitor://localhost`,
 * Android `https://localhost`). 그래서 hostname 만 보고 "로컬이면 개발"이라고 짜면
 * **스토어에 나간 앱이 통째로 무음이 된다** — 되돌리려면 재심사다.
 * 같은 함정으로 실제 사고가 있었다(디버그 치트 패널·GA debug_mode 가 스토어 빌드에
 * 노출, PCAlba v1.0.8 에서 수정).
 * 로컬 개발 서버는 **예외 없이 포트가 붙는다**(8800 · 5173 · 4173 …). 네이티브 웹뷰는
 * 안 붙는다. 그래서 판정을 «http(s) + 로컬 호스트 + 포트 있음 + 네이티브 아님» 넷의
 * AND 로 조인다. 넷 다 맞아야 조용하다 — 애매하면 **소리를 낸다**(배포 쪽이 안전하다).
 *
 * ── 우선순위 (위가 이긴다) ────────────────────────────────────────────────
 *  1. `?mute=1` / `?mute=0`  — 링크 하나로 이번 회차만. 저장소를 안 건드린다.
 *  2. 로컬 개발 서버(또는 `file:`) → **무음. 예외 없다.** 게임 안 음소거 버튼으로도
 *     못 켠다 — 로컬에서 소리를 들을 유일한 길은 `?mute=0` 링크다.
 *  3. 이번 세션에 사람이 직접 토글한 값 (배포에서만 의미가 있다).
 *  4. 저장된 플레이어 설정.
 *
 * 쓰는 법:
 *   var saved = localStorage.getItem('dgl_mute') === '1';
 *   var muted = window.DGL_AUDIO ? window.DGL_AUDIO.muted(saved) : saved;
 *   // 사람이 토글하면
 *   if (window.DGL_AUDIO) window.DGL_AUDIO.setOverride(next);
 *
 * ★ 드롭인이 없을 때는 **종전대로 소리가 난다** — 배선이 빠졌다고 게임이 조용해지면
 *   그건 눈에 안 띄는 고장이다. 배선 여부는 게이트가 본다.
 */
(function () {
  if (window.DGL_AUDIO) return;

  /* 로컬로 볼 호스트 — 루프백 · `.local`(Bonjour) · 사설망(폰 실기 테스트) */
  var LOCAL_HOST =
    /^(localhost|0\.0\.0\.0|127(\.\d{1,3}){3}|\[?::1\]?|[^.]+\.local|[^.]+\.localhost|10(\.\d{1,3}){3}|192\.168(\.\d{1,3}){2}|172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2})$/i;

  /** Capacitor 네이티브 웹뷰인가 — 여기서 true 면 **무조건 배포다** */
  function isNative() {
    try {
      var C = window.Capacitor;
      if (!C) return false;
      if (typeof C.isNativePlatform === 'function') return !!C.isNativePlatform();
      return !!C.platform && C.platform !== 'web';
    } catch (e) {
      return false;
    }
  }

  /**
   * 주소 하나가 «로컬 개발 서버» 인가 — **순수 함수**(테스트가 이걸 부른다).
   * 네이티브 판정은 여기 넣지 않는다: 주소만으로 답할 수 있어야 표로 검증된다.
   */
  function isLocalUrl(href) {
    var u;
    try {
      u = new URL(String(href));
    } catch (e) {
      return false;
    }
    /* ★ `file:` 은 **로컬이다** — 사장님이 dist 를 그냥 더블클릭해 여는 경우가 여기다.
       네이티브 웹뷰는 file: 이 아니다(iOS `capacitor://localhost` · Android `https://localhost`,
       실측: 게임 4종 capacitor.config 전부). 혹시 미래에 바뀌어도 `isNative()` 가 먼저 막는다.
       `capacitor:` · `ionic:` 은 배포 취급 — 그 스킴이 곧 네이티브다. */
    if (u.protocol === 'file:') return true;
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
    if (!u.port) return false; // ★ 포트 없음 = 네이티브 웹뷰 가능성 → 로컬로 안 본다
    return LOCAL_HOST.test(u.hostname);
  }

  /** `?mute=` — 값이 없으면 null(판정 안 함), `0` 이면 켬, 나머지는 끔 */
  function urlForced(search) {
    try {
      var v = new URLSearchParams(search).get('mute');
      return v === null ? null : v !== '0';
    } catch (e) {
      return null;
    }
  }

  var forced = urlForced(location.search);
  var local = !isNative() && isLocalUrl(location.href);
  /* 이번 세션에 사람이 직접 정한 값. 저장소가 아니라 **메모리** 다 — 로컬에서 한 번 켰다고
     다음 부팅까지 시끄러우면 애초에 이 파일을 만든 이유가 사라진다. */
  var override = null;

  /**
   * ★★ 안전망 — 로컬이면 **스피커로 가는 선을 아예 끊는다.**
   *
   * 위의 판정(`muted()`)은 게임이 «물어봐 줘야» 듣는다. 그런데 소리를 내는 입구는 계속
   * 늘어나고(스플래시 · sound.js · 엔진 · 다음 게임), 한 곳이라도 안 물어보면 그 하나가
   * 로컬에서 울린다 — 그게 사장님이 두 번 말한 그 짜증이다
   * (*"스플래시도 끄고 걍 다 꺼, 소리 자체가 나면 안 돼"*).
   * 그래서 판정을 안 거친 코드까지 여기서 막는다. **로컬에서만** 돈다 — 배포에서는
   * 이 함수가 아예 안 불린다.
   *
   * ★ 게임을 깨뜨리지 않는 게 조건이다:
   *   · `play()` 는 **resolved Promise** 를 돌려준다. undefined 를 주면 흔한
   *     `play().catch(...)` 가 그 자리에서 터진다.
   *   · Web Audio 는 그래프를 그대로 둔 채 **destination 으로 가는 연결만** 끊고
   *     대상 노드를 반환한다(`connect` 의 원래 반환값). 게임 코드는 아무것도 모른다.
   *   · 무엇이 실패하든 통째로 삼킨다. 소리를 끄려다 게임이 안 뜨면 그게 더 큰 사고다.
   */
  function hardMute() {
    try {
      var M = window.HTMLMediaElement && window.HTMLMediaElement.prototype;
      if (M && M.play && !M.play.__dgl) {
        var play = M.play;
        M.play = function () {
          try {
            this.muted = true;
            this.volume = 0;
          } catch (e) {}
          /* 소리 없는 그림 영상(<video>)은 소리를 못 낸다 — 막으면 장면이 첫 프레임에 멎는다(더빙 파티 움직이는 컷 · 2026-12-10).
             muted 를 걸었으니 원래 play 로 돌린다. 오디오(<audio>)는 그대로 삼킨다 */
          if (this.tagName === 'VIDEO') {
            try { return play.apply(this, arguments); } catch (e) { return Promise.resolve(); }
          }
          return Promise.resolve();
        };
        M.play.__dgl = play;
      }
      var N = window.AudioNode && window.AudioNode.prototype;
      if (N && N.connect && !N.connect.__dgl) {
        var connect = N.connect;
        N.connect = function (dest) {
          try {
            if (dest && dest.context && dest === dest.context.destination) return dest;
          } catch (e) {}
          return connect.apply(this, arguments);
        };
        N.connect.__dgl = connect;
      }
    } catch (e) {
      /* 안전망이 안 걸려도 판정(muted)은 그대로 돈다 */
    }
  }
  if (local) hardMute();

  /* ── ★★ 게임 시간 멈춤 버스 `DGL_PAUSE` (2026-11-02 사장님 «다른 탭으로 가면 전투 멈추고 소리 멈추기 — 내 게임들이 이걸 맨날 실수해») ──
     소리만 멈추면 반쪽이다 — 앱을 내렸다 돌아오면 그 사이 전투·웨이브·쿨다운이 흘러가 있었다(첫 프레임 dt 가 «밖에 있던 시간» 통째).
     멈추는 이유는 둘이고 출처는 여기 하나다:
       · 'app' — 앱 밖으로 나감(홈·다른 앱·알림창·전화·화면 꺼짐). 아래 앱 수명주기가 직접 켜고 끈다. 게임은 안 건드린다.
       · 그 밖의 이름(보통 'ui') — 게임 안 다른 탭·창. 전투 중 상점·가방·설정·팝업을 여는 셸이 `DGL_PAUSE.set('ui', true/false)`.
     게임 루프는 한 줄로 붙는다: `dt = DGL_PAUSE.step(rawDt, 최대치)` — 멈춤이면 0, 돌아온 첫 프레임의 큰 dt 는 최대치로 자른다.
     소리는 `DGL_PAUSE.on(function (paused) { … })` 로 전투 효과음을 멈춘다(BGM 은 장르 관례대로).
     재는 자(업무폰): `DGL_PAUSE.clock(function () { return 전투시간초 })` 를 걸면 나갈 때·돌아올 때·돌아온 1초 뒤 게임 시간을
     콘솔(`DGL_CLOCK out|in|after t=…`)에 찍고 `core/tools/phone/bg-audio.mjs --clock` 이 logcat 으로 «밖에 있던 동안 안 흘렀나»를 잰다.
     게이트 = `core/tools/check-pause-on-blur.mjs` */
  var pauseBus = (function () {
    var reasons = {};
    var subs = [];
    var clockFn = null;
    var reasonSubs = [];   // 이유 하나가 켜지고 꺼질 때마다(멈춤 여부가 그대로여도) — 소리 재우기('ad')가 듣는다
    function list() {
      return Object.keys(reasons);
    }
    function paused() {
      return list().length > 0;
    }
    function log(tag) {
      if (!clockFn) return;
      try {
        console.log('DGL_CLOCK ' + tag + ' t=' + Number(clockFn()).toFixed(3));
      } catch (e) {}
    }
    function set(reason, on) {
      reason = String(reason || 'ui');
      on = !!on;
      if (!!reasons[reason] === on) return;
      var was = paused();
      if (on) reasons[reason] = true;
      else delete reasons[reason];
      if (reason === 'app') {
        if (on) log('out');
        else {
          log('in');
          setTimeout(function () { log('after'); }, 1000);
        }
      }
      reasonSubs.forEach(function (fn) {
        try {
          fn(reason, on);
        } catch (e) {}
      });
      var now = paused();
      if (was === now) return;
      subs.slice().forEach(function (fn) {
        try {
          fn(now, list());
        } catch (e) {}
      });
    }
    return {
      /** 멈춤 이유 켜기/끄기 — 'app' 은 이 파일이 쥔다. 게임 안 탭·창은 'ui'(또는 다른 이름) */
      set: set,
      /** 지금 하나라도 멈춤 이유가 있나 */
      paused: paused,
      /** 켜진 이유 목록 */
      reasons: list,
      /** 멈춤이 바뀔 때 fn(paused, reasons) — 해제 함수를 돌려준다 */
      on: function (fn) {
        subs.push(fn);
        return function () {
          var i = subs.indexOf(fn);
          if (i >= 0) subs.splice(i, 1);
        };
      },
      /** 이유 하나가 바뀔 때마다 fn(reason, on) — 멈춤 여부가 그대로여도 부른다 */
      onReason: function (fn) {
        reasonSubs.push(fn);
      },
      /** 게임 루프의 dt — 멈춤이면 0, 아니면 max 로 자른다(단위는 부르는 쪽 것 그대로) */
      step: function (dt, max) {
        if (paused()) return 0;
        dt = Number(dt) || 0;
        if (dt < 0) return 0;
        return max != null && dt > max ? max : dt;
      },
      /** 재는 자가 읽을 게임 시간(초) — 전투·판이 흐른 시간을 돌려주는 함수 */
      clock: function (fn) {
        clockFn = typeof fn === 'function' ? fn : null;
      },
    };
  })();
  window.DGL_PAUSE = pauseBus;

  /* 앱을 떠나면 모든 웹 게임의 소리를 멈춘다. Phaser/바닐라 게임이 각각 수명주기를
     배선하지 않아도 Web Audio 와 <audio> 양쪽에 적용된다. */
  (function installAppAudioLifecycle() {
    if (typeof document === 'undefined' || !document.addEventListener) return;
    var contexts = [];
    var suspended = [];
    var pausedMedia = [];
    /* play() 를 부른 미디어 전부 — `new Audio()` 는 문서에 안 붙어서 querySelectorAll 로는 못 찾는다
       (스플래시 징글이 그렇다 · 방구석뽑기왕 업무폰 2026-10-28). 그래서 재생을 부른 쪽을 직접 기억한다. */
    var knownMedia = [];
    var inactive = false;
    /* ★ 아이폰은 오디오 장치를 못 잡으면(통화 중 · 다른 앱이 소리를 쥠 · 복귀 직후) `resume()` 이
       «Failed to start the audio device» 로 거절한다. Phaser 는 포커스·복귀 때마다 그 약속을
       받는 손 없이 부른다(WebAudioSoundManager `onFocus`·`onGameVisible`) → 복귀할 때마다
       unhandledrejection 이 터져 `js_error` 가 쌓이고 리뷰 요청도 막힌다(PC방 iOS 2.0.6 실측,
       읽힌 오류 전부가 이것). 소리가 한 번 안 켜진 것은 오류가 아니다 — 다음 복귀·터치에 다시 켠다.
       부른 쪽은 원래 약속을 그대로 받는다(직접 then/catch 를 걸어도 된다). */
    function quietRejections(context) {
      ['resume', 'suspend'].forEach(function (method) {
        var native = context[method];
        if (typeof native !== 'function') return;
        context[method] = function () {
          var promise = native.apply(context, arguments);
          if (promise && typeof promise.catch === 'function') promise.catch(function () {});
          return promise;
        };
      });
    }
    /* ★ 아이폰이 오디오 장치를 못 잡은 순간에 만든 컨텍스트는 sampleRate 가 0 이라 `currentTime`(프레임 ÷ sampleRate)이
       평생 NaN 이다. Phaser 가 그 값을 `setValueAtTime` 에 넣다 던지고(«The provided value is non-finite»), 시작 못 한 곡을
       앱을 내릴 때 멈추다 또 던졌다(«cannot call stop without calling start first» · 찜질방 iOS 1.0.30 t-261204-89jt·pc7k).
       그 컨텍스트는 이번 판엔 소리가 없다 — 시각은 0 으로 주고, 소스의 시작·멈춤이 던지는 것도 받아 게임은 그대로 돈다.
       (sampleRate 를 억지로 줘서 다시 만들지 않는다 — 장치 값이 0 이면 WebKit 리샘플러 배율이 무한대가 된다) */
    function calmDeadContext(context) {
      if (typeof context.currentTime !== 'number' || isFinite(context.currentTime)) return;
      console.warn('[audio] 오디오 장치 없이 만들어진 컨텍스트 — 이번 판은 무음 · sampleRate ' + context.sampleRate);
      Object.defineProperty(context, 'currentTime', { configurable: true, get: function () { return 0; } });
      var nativeSource = context.createBufferSource;
      context.createBufferSource = function () {
        var source = nativeSource.apply(context, arguments);
        ['start', 'stop'].forEach(function (method) {
          var native = source[method];
          source[method] = function () {
            try { native.apply(source, arguments); } catch (e) {}
          };
        });
        return source;
      };
    }
    /* ★ 앱을 내린 동안엔 게임이 부르는 resume()·play() 를 막는다 — 돌아오면 그때 켠다.
       게임 코드는 소리를 낼 때마다 «잠들었으면 깨운다»(ctx.resume())를 부르는 게 흔하다. 그러면 stop() 이 재운 직후
       다음 BGM 음표가 다시 깨워 앱을 내려도 소리가 계속 났다(안드로이드 2026-10-21 · 예전부터 고질).
       게임마다 고치지 않고 여기서 한 번에 막는다: 쉬는 중의 resume 은 «돌아오면 켤 목록» 에 넣고 바로 끝낸다. */
    function holdWhileInactive(context) {
      var nativeResume = context.resume;
      if (typeof nativeResume !== 'function') return;
      context.resume = function () {
        if (inactive) {
          if (suspended.indexOf(context) < 0) suspended.push(context);
          return Promise.resolve();
        }
        return nativeResume.apply(context, arguments);
      };
    }
    if (window.HTMLMediaElement && window.HTMLMediaElement.prototype.play) {
      var nativePlay = window.HTMLMediaElement.prototype.play;
      window.HTMLMediaElement.prototype.play = function () {
        if (knownMedia.indexOf(this) < 0) knownMedia.push(this);
        if (inactive) {
          if (pausedMedia.indexOf(this) < 0) pausedMedia.push(this);
          return Promise.resolve();
        }
        /* ★ 자동재생 정책이 재생을 거절해도(«The play method is not allowed …» — 파이어폭스가 탭을 뒤에서 열었다
           앞으로 가져왔을 때 · PC방 웹 474fed761 t-261113-tzvf) 그건 «이번엔 소리를 못 켰다»일 뿐이다 — 위 resume() 과 같다.
           받는 손 없이 부른 play() 도 있다(서드파티·옛 코드). 거절을 여기서 한 번 받아 unhandledrejection 으로 새지 않게 하고,
           부른 쪽은 원래 약속을 그대로 받는다(직접 then/catch 를 걸어도 된다). */
        var promise = nativePlay.apply(this, arguments);
        if (promise && typeof promise.catch === 'function') promise.catch(function () {});
        return promise;
      };
    }
    ['AudioContext', 'webkitAudioContext'].forEach(function (name) {
      var NativeContext = window[name];
      if (!NativeContext) return;
      function TrackedContext(options) {
        var context = new NativeContext(options);
        calmDeadContext(context);
        quietRejections(context);
        holdWhileInactive(context);
        contexts.push(context);
        if (inactive && context.suspend) context.suspend().catch(function () {});
        /* ★ stop() 은 그 순간 'running' 인 것만 재운다. 첫 터치의 resume() 이 아직 진행 중(웹뷰가 오디오 장치를 여는 중)일 때
           앱을 내리면 그때는 'suspended' 라 건너뛰고, 곧 resume 이 끝나 뒤에서 소리가 났다(방구석뽑기왕 업무폰 2026-10-28 ·
           bg-audio 첫 실행 2/2 재현). 상태가 어떤 길로 켜지든 쉬는 중이면 바로 다시 재운다 — 돌아오면 resume() 이 켠다. */
        if (context.addEventListener) {
          context.addEventListener('statechange', function () {
            if (!inactive || context.state !== 'running') return;
            if (suspended.indexOf(context) < 0) suspended.push(context);
            context.suspend().catch(function () {});
          });
        }
        return context;
      }
      TrackedContext.prototype = NativeContext.prototype;
      window[name] = TrackedContext;
    });
    /* ★ 소리를 재우는 이유는 둘이다 — 'app'(앱 밖) · 'ad'(광고 도중). 포털 쉼이 광고 앞뒤로 `DGL_PAUSE.set('ad', …)` 를 켜고 끈다.
       Phaser 매니저만 끄던 때는 DOM 게임의 `new Audio()` BGM 이 광고 위로 계속 났다(한 번뿐인 인생 GamePix 반려 2026-11-05).
       둘 중 하나라도 켜져 있으면 잠들고, 둘 다 풀려야 깬다 — 광고 중 앱을 내렸다 와도 광고가 끝나기 전엔 안 켜진다. */
    var holds = {};
    function hold(reason, on) {
      if (!!holds[reason] === on) return;
      if (on) holds[reason] = true;
      else delete holds[reason];
      if (reason === 'app') pauseBus.set('app', on);
      var want = Object.keys(holds).length > 0;
      if (want && !inactive) silence();
      else if (!want && inactive) wake();
    }
    pauseBus.onReason(function (reason, on) { if (reason === 'ad') hold('ad', on); });
    function stop() { hold('app', true); }
    function resume() { if (!document.hidden) hold('app', false); }
    function silence() {
      inactive = true;
      contexts.forEach(function (context) {
        if (context.state === 'running') {
          suspended.push(context);
          context.suspend().catch(function () {});
        }
      });
      var media = knownMedia.slice();
      document.querySelectorAll('audio,video').forEach(function (m) { if (media.indexOf(m) < 0) media.push(m); });
      media.forEach(function (m) {
        /* 멈출 때 문서에 붙어 있었나를 같이 적는다 — 붙어 있던 게 그새 떨어졌으면 버린 것이라 다시 안 켠다 */
        if (!m.paused) { m.__dglWasConnected = !!m.isConnected; pausedMedia.push(m); m.pause(); }
      });
      /* 끝난 것은 잊는다 — 계속 쌓이지 않게 */
      knownMedia = knownMedia.filter(function (m) { return !m.ended; });
    }
    function wake() {
      inactive = false;
      suspended.splice(0).forEach(function (context) {
        if (context.state === 'suspended') context.resume().catch(function () {});
      });
      pausedMedia.splice(0).forEach(function (media) {
        if (media.isConnected || !media.__dglWasConnected) media.play().catch(function () {});
      });
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else resume(); });
    window.addEventListener('pagehide', stop);
    window.addEventListener('pageshow', resume);
    window.addEventListener('blur', stop);
    window.addEventListener('focus', resume);
    /* ★ 안드로이드 캐퍼시터 웹뷰는 홈 버튼·앱 전환에 위 다섯을 하나도 안 쏜다 — document 에 pause/resume 만 온다.
       이게 없으면 앱을 내려도 배경음이 계속 난다. 웹·데스크톱엔 이 이벤트가 없다. */
    document.addEventListener('pause', stop);
    document.addEventListener('resume', resume);
    if (document.hidden) stop();
  })();

  window.DGL_AUDIO = {
    /** 지금 여기가 로컬 개발 서버인가 */
    local: local,
    /** `?mute=` 로 강제된 값 (없으면 null) */
    forced: forced,
    /** 최종 판정 — `saved` 는 게임이 저장해 둔 음소거 값 */
    muted: function (saved) {
      if (forced !== null) return forced;
      /* ★ 로컬이면 **무조건** 조용하다 — 게임 안 음소거 버튼으로도 못 켠다
         (2026-08-30 사장님: "걍 다 꺼, 소리 자체가 나면 안 돼").
         로컬에서 소리를 들을 유일한 길은 `?mute=0` 링크다. */
      if (local) return true;
      if (override !== null) return override;
      return !!saved;
    },
    /**
     * 사람이 게임 안에서 토글했다 — **배포에서만** 의미가 있다(로컬은 위에서 이미 잠긴다).
     * 저장소가 아니라 메모리에 둔다: 이 값이 남으면 다음 부팅이 또 시끄럽다.
     */
    setOverride: function (v) {
      override = !!v;
    },
    /** 테스트용 순수 함수 */
    isLocalUrl: isLocalUrl,
    /** 안전망이 실제로 걸렸나 — 진단·테스트용 */
    hardMuted: local && !!(window.HTMLMediaElement && window.HTMLMediaElement.prototype.play.__dgl),
  };
})();
