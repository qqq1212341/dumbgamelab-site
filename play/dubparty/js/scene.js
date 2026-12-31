"use strict";
/* 더빙 파티 — 장면 재생기. 그림 컷 타임라인(clip.cuts)을 시계에 맞춰 바꾸고, 소리 목록을 같은 시계로 Web Audio 에 건다.
 * 게임 시간은 DGL_PAUSE 를 거친다 — 앱을 내리면 장면이 멈추고 소리를 끊는다. */
const Scene = (() => {
  let run = null;   // { clip, t, to, onTick, onEnd, raf, last }

  function cutOf(clip, t) {
    let cut = clip.cuts[0];
    for (const c of clip.cuts) if (t >= c.t) cut = c;
    return cut;
  }
  /** 그 시각의 정지 그림 — 내 장면은 컷이 하나(영상 통째)라 대사마다 뽑아 둔 한 장을 쓴다 */
  const cutAt = (clip, t) => (clip.stills && clip.stills.length ? clip.stills.reduce((a, s) => (s.t <= t + 0.05 ? s : a)).img : cutOf(clip, t).img);

  /* 말하는 컷의 입 — 컷 그림 → [다문 그림, 벌린 그림]. 여기 없는 컷은 입이 안 움직인다 */
  const LIPS = {
    b2: ["b2-shut", "b2"],
    b3: ["b3", "b3-open"],
    b4: ["b4", "b4-open"],
    s2: ["s2", "s2-open"],
    s3: ["s3", "s3-open"],
    v2: ["v2", "v2-open"],
    v3: ["v3", "v3-open"],
  };
  const lipImages = (img) => LIPS[img] || [img];

  /** 소리 파일의 시각 t 세기(0~1) */
  function loud(buffer, t) {
    const d = buffer.getChannelData(0), r = buffer.sampleRate;
    const a = Math.max(0, Math.floor((t - 0.04) * r)), b = Math.min(d.length, Math.floor((t + 0.04) * r));
    let s = 0;
    for (let i = a; i < b; i += 4) s += d[i] * d[i];
    return b > a ? Math.min(1, Math.sqrt(s / ((b - a) / 4)) * 4) : 0;
  }

  /** 목소리 세기 v(0~1)에 맞는 입 — 여닫이는 1초에 12번까지(파르르 떨지 않게) */
  function mouthAt(img, t, v) {
    const l = LIPS[img];
    if (!l) return img;
    const beat = Math.floor(t * 12);
    if (mouthAt.img !== img || mouthAt.beat !== beat) { mouthAt.img = img; mouthAt.beat = beat; mouthAt.open = v > 0.16; }
    return l[mouthAt.open ? 1 : 0];
  }

  /** 장면 그림 칸을 시각 t 로 맞춘다 */
  function paint(el, clip, t, v = 0) {
    if (!el) return;
    const img = mouthAt(cutAt(clip, t), t, v);
    if (el.dataset.cut !== img) {
      el.dataset.cut = img;
      el.src = IMG(img);
    }
    // 첫 대사 준비 중에는 직전에 재생한 영상도 숨기고 첫 컷을 정지해 둔다.
    if (t < 0) {
      if (filmEl && filmEl.previousElementSibling === el) filmEl.hidden = true;
      return;
    }
    film(el, cutOf(clip, t), t);
  }

  /* 움직이는 컷 — 그림 칸 바로 뒤(같은 grid 칸이라 위에 겹친다)에 소리 없는 영상을 둔다. 컷이 바뀔 때만 감는다.
   * 영상이 컷보다 짧으면 마지막 프레임에 멈춰 있다. 영상이 없으면 그림(입 여닫이)이 그대로 보인다 */
  let filmEl = null;
  function film(el, cut, t) {
    let v = el.nextElementSibling && el.nextElementSibling.classList.contains("scene-vid") ? el.nextElementSibling : null;
    /* 램 적은 폰·메모리 경고 뒤엔 그림(입 여닫이)만 — 영상 디코더가 마이크와 겹치는 녹음실에서 OS 가 앱을 껐다(t-261225-09g7 · RAM 1.8GB).
     * 앞 화면에서 네이티브 크래시로 꺼졌던 폰(FELL)도 7일은 그림만 — 화웨이 Kirin 710 한 기종만 녹음실·홈에서 켠 지 3~16초에 꺼졌다(스택이 없어 영상 디코더 탓은 추정).
     * 손님 영상(sync)은 영상이 곧 장면이라 그대로 튼다 */
    if ((FELL || (cut.vid && !v ? lowMem() : LOW_MEM)) && !cut.sync) {
      if (LOW_MEM && !film.saved && window.__DGL_CRASH && __DGL_CRASH.crumb) { film.saved = true; __DGL_CRASH.crumb("lowmem-save"); }   // 다음 표본이 «아끼고도 꺼졌나»를 말해 준다
      if (FELL && !film.told && window.__DGL_CRASH && __DGL_CRASH.crumb) { film.told = true; __DGL_CRASH.crumb("장면 영상 끔"); }   // 이래도 꺼지면 다음 기록이 영상 탓이 아니라고 말해 준다
      if (v) { v.pause(); v.removeAttribute("src"); v.load(); v.remove(); if (filmEl === v) filmEl = null; }
      return;
    }
    if (!cut.vid) { if (v && !v.hidden) { v.hidden = true; v.pause(); } return; }
    if (!v) {
      v = document.createElement("video");
      v.className = "scene scene-vid";
      v.muted = true; v.playsInline = true; v.preload = LOW_MEM ? "metadata" : "auto";
      v.setAttribute("playsinline", "");
      el.after(v);
    }
    const key = `${cut.vid}@${cut.t}`;
    if (v.dataset.cut !== key) {
      v.dataset.cut = key;
      if (!v.src.endsWith(VID(cut.vid))) v.src = VID(cut.vid);
      v.currentTime = (cut.from || 0) + Math.max(0, t - cut.t);
      v.play().catch(() => {});
    } else if (cut.sync && run && !run.wait) follow(v, cut.from + t - cut.t);
    v.hidden = false;
    filmEl = v;
  }

  /** 손님 영상은 입과 소리가 맞아야 한다 — 조금 밀리면 빠르기로 따라잡고, 많이 밀리면 감는다 */
  function follow(v, want) {
    const late = want - v.currentTime;
    if (v.seeking) return;
    if (Math.abs(late) > 0.6 && want < (v.duration || Infinity) - 0.1) { v.currentTime = want; return; }
    const rate = Math.abs(late) < 0.05 ? 1 : 1 + Math.max(-0.2, Math.min(0.2, late));
    if (Math.abs(v.playbackRate - rate) > 0.02) v.playbackRate = rate;
  }

  function stop() {
    if (run) cancelAnimationFrame(run.raf);
    AudioKit.stopAll();
    if (filmEl) { filmEl.pause(); filmEl.dataset.cut = ""; }
    run = null;
  }

  /** 화면이 바뀌어 떨어져 나간 영상 — 쓰레기 수거를 기다리지 않고 디코더·버퍼를 바로 놓는다(t-261216-d8hy) */
  function drop() {
    if (!filmEl || filmEl.isConnected) return;
    filmEl.removeAttribute("src");
    filmEl.load();
    filmEl = null;
  }

  /**
   * from→to 를 돈다. sounds = [{ buffer, t }] (t = 장면 시각, 그 순간 소리 시작 · 음수면 앞을 자르고 시작)
   * onTick(t) 매 프레임 · onEnd() 끝.
   */
  function play(clip, from, to, { sounds = [], onTick, onEnd, onAbort, img, mute = false } = {}) {
    stop();
    /* mute = 소리는 안 내고 입 모양만 맞춘다(커튼콜 되풀이) */
    const launch = (from) => {
      const t0 = sounds.length && !mute ? AudioKit.ac().currentTime + 0.05 : 0;
      if (!mute) for (const s of sounds) {
        const rel = s.t - from;
        if (s.t + s.buffer.duration < from) continue;
        if (rel >= 0) AudioKit.play(s.buffer, t0 + rel);
        else AudioKit.play(s.buffer, t0, -rel);
      }
    };
    /* 내 장면 = 영상이 실제로 돌기 시작한 순간에 시계와 소리를 같이 연다(길어도 4초) */
    const film0 = clip.my && from >= 0 && img ? clip.cuts[0].from + from - clip.cuts[0].t : -1;
    run = { clip, t: from, to, onTick, onEnd, onAbort, img, last: performance.now(), wait: film0 >= 0 ? performance.now() + 4000 : 0 };
    if (!run.wait) launch(from);
    const tick = (now) => {
      if (!run) return;
      if (run.wait) {
        const v = filmEl, gone = v && !v.seeking && !v.paused ? v.currentTime - film0 : 0;
        if (gone > 0.01 && gone < 1 || now > run.wait) {
          run.wait = 0;
          run.t = from + Math.max(0, Math.min(0.5, gone));
          run.last = now;
          launch(run.t);
        } else { run.raf = requestAnimationFrame(tick); return; }
      }
      const dt = window.DGL_PAUSE ? DGL_PAUSE.step((now - run.last) / 1000, 0.1) : (now - run.last) / 1000;
      run.last = now;
      run.t = Math.min(run.to, run.t + dt);
      paint(run.img, clip, run.t, sounds.reduce((m, s) => Math.max(m, s.buffer ? loud(s.buffer, run.t - s.t) : 0), 0));
      if (run.onTick) run.onTick(run.t);
      if (run.t >= run.to) {
        const end = run.onEnd;
        if (clip.my && filmEl) filmEl.pause();   // 영상은 고른 구간 뒤로도 이어진다
        run = null;
        if (end) end();
        return;
      }
      run.raf = requestAnimationFrame(tick);
    };
    for (const c of clip.cuts) for (const n of lipImages(c.img)) { const im = new Image(); im.src = IMG(n); }   // 입 그림은 미리 받아 둔다(첫 여닫이 깜빡임)
    paint(img, clip, from);
    if (onTick) onTick(from);
    run.raf = requestAnimationFrame(tick);
    return run;
  }

  /** 대사 하나만 다시 볼 때의 장면 — 그 대사의 컷 하나로 처음부터 끝까지(일찍 말한 녹음이 앞 컷을 끌고 오지 않게) */
  function only(clip, line, from) {
    const mid = (line.start + line.end) / 2;
    const cut = cutOf(clip, mid);
    return { ...clip, cuts: [{ ...cut, t: from, from: (cut.from || 0) + (cut.sync ? from - cut.t : 0) }] };
  }

  const now = () => (run ? run.t : 0);
  if (window.DGL_PAUSE) {
    DGL_PAUSE.clock(now);
    /* 앱 밖으로 나가면 지금 테이크를 끊는다(반쯤 녹음된 테이크는 버린다) — 돌아와서 다시 누른다 */
    DGL_PAUSE.on((paused) => {
      if (!paused || !run) return;
      const abort = run.onAbort;
      stop();
      if (abort) abort();
    });
  }
  return { play, only, stop, drop, paint, cutAt, cutOf, mouthAt, lipImages, loud, now, playing: () => !!run };
})();
