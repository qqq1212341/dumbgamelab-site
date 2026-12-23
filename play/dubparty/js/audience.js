"use strict";
/* 더빙 파티 — 시사회 객석 + 연기 이름.
 * Audience = 객석 그림 띠(assets/img/aud-*.webp · 같은 구도로 그린 원화 7장). 상태마다 원화를 박자에 맞춰 넘긴다(웃음 2장 · 박수 2장).
 *   그림은 처음부터 다 겹쳐 두고 보이는 것만 바꾼다 — 넘길 때 빈 칸이 안 번쩍인다.
 * Acting = 녹음 한 줄을 듣고 붙이는 연기 이름(높이·빠르기·크기·박자). 못했다는 말은 없다 — 무엇을 해도 이름이 하나 나온다.
 *   모은 이름 = state.acts { id: 횟수 } · 커튼콜에 «몇/10» 칸으로 보인다. */
const Audience = (() => {
  const SHOTS = { idle: ["idle"], laugh: ["laugh1", "laugh2"], gasp: ["gasp"], clap: ["clap1", "clap2"], flat: ["flat"] };
  const BEAT = { laugh: 170, clap: 140 };   // 원화 한 장이 서 있는 시간(ms)
  const ALL = [...new Set(Object.values(SHOTS).flat())];
  let el = null, timer = 0, back = 0, mood = "";

  const html = () => `<div class="aud" id="aud" data-mood="idle" aria-hidden="true">${ALL.map((n) => `<img data-shot="${n}" src="${IMG("aud-" + n)}" alt=""${n === "idle" ? "" : " hidden"}>`).join("")}</div>`;

  function face(n) { if (el) for (const im of el.children) im.hidden = im.dataset.shot !== n; }

  /** 표정을 바꾼다 · ms 뒤 원래대로(0 = 그대로 둔다) */
  function set(next, ms = 0) {
    el = document.getElementById("aud");
    clearInterval(timer); clearTimeout(back);
    if (!el) return;
    mood = next;
    el.dataset.mood = next;
    const shots = SHOTS[next], own = el;
    let k = 0;
    face(shots[0]);
    if (shots.length > 1) timer = setInterval(() => {
      if (!own.isConnected) { clearInterval(timer); return; }
      face(shots[++k % shots.length]);
    }, BEAT[next]);
    if (ms) back = setTimeout(() => { if (own.isConnected) set("idle"); }, ms);
  }
  return { html, set, get mood() { return mood; }, laughs: SHOTS.laugh };
})();

const Acting = (() => {
  const LIST = [
    { id: "silent", name: __t('무성영화 배우') },
    { id: "whisper", name: __t('속삭이는 첩보원') },
    { id: "loud", name: __t('인간 확성기') },
    { id: "high", name: __t('돌고래 성대') },
    { id: "low", name: __t('동굴 목소리') },
    { id: "roller", name: __t('음정 롤러코스터') },
    { id: "fast", name: __t('속사포 배우') },
    { id: "slow", name: __t('느긋한 거북이') },
    { id: "sharp", name: __t('칼박자 성우') },
    { id: "natural", name: __t('생활 연기 달인') },
  ];

  /** 목소리 높이(Hz) 표본 — 40ms 창 자기상관. 울림이 또렷한 창만 */
  function pitches(buffer, span) {
    const d = buffer.getChannelData(0), sr = buffer.sampleRate, step = Math.max(1, Math.floor(sr / 8000)), r = sr / step;
    const n = Math.floor(r * 0.04), lo = Math.floor(r / 500), hi = Math.floor(r / 75), out = [];
    for (let at = span.on; at + 0.08 < span.off; at += 0.03) {
      const o = Math.floor(at * sr), x = new Float32Array(n + hi);
      for (let i = 0; i < x.length; i++) x[i] = d[o + i * step] || 0;
      let e0 = 0;
      for (let i = 0; i < n; i++) e0 += x[i] * x[i];
      if (Math.sqrt(e0 / n) < 0.006) continue;
      const norm = [];
      let best = 0;
      for (let lag = lo; lag <= hi; lag++) {
        let s = 0, e = 0;
        for (let i = 0; i < n; i++) { s += x[i] * x[i + lag]; e += x[i + lag] * x[i + lag]; }
        norm[lag] = s / (Math.sqrt(e0 * e) || 1);
        if (norm[lag] > best) best = norm[lag];
      }
      if (best < 0.6) continue;
      /* 두 배 주기에 속지 않게 — 최고값의 92% 를 넘는 첫 봉우리 */
      for (let lag = lo + 1; lag < hi; lag++) if (norm[lag] > best * 0.92 && norm[lag] >= norm[lag - 1] && norm[lag] >= norm[lag + 1]) { out.push(r / lag); break; }
    }
    return out.sort((a, b) => a - b);
  }

  /** 테이크 하나 → 연기 id. cue = 원음에서 말한 구간(cueOf) */
  function read(take, cue) {
    const buffer = take && (take.original || take.buffer), span = take && take.span;
    if (!buffer || !span) return "silent";
    let top = 0;
    for (let t = span.on; t < span.off; t += 0.05) top = Math.max(top, Scene.loud(buffer, t) / 4);
    const f = pitches(buffer, span), q = (p) => f[Math.floor((f.length - 1) * p)];
    const pace = (span.off - span.on) / Math.max(0.2, cue.off - cue.on);
    if (top < 0.02) return "whisper";
    if (f.length >= 6) {
      if (q(0.5) > 330) return "high";
      if (q(0.5) < 115) return "low";
      if (q(0.9) / q(0.1) > 2) return "roller";
    }
    if (pace < 0.65) return "fast";
    if (pace > 1.4) return "slow";
    if (top >= 0.24) return "loud";
    return take.score >= 0.8 ? "sharp" : "natural";
  }

  /** 도감에 적는다 → { id, name, fresh(처음), have, total } */
  function collect(id) {
    const fresh = !state.acts[id];
    state.acts[id] = (state.acts[id] || 0) + 1;
    saveState();
    return { id, name: LIST.find((a) => a.id === id).name, fresh, have: LIST.filter((a) => state.acts[a.id]).length, total: LIST.length };
  }
  return { LIST, read, collect, pitches };
})();

/* 자막 — 낱말마다 span. 내 대사는 목소리 구간에 맞춰 한 낱말씩 튀어나온다 */
const Caption = {
  words: (text) => text.split(" ").map((w) => `<span>${UI.esc(w)}</span>`).join(" "),
  /** 구간 진행(0~1) → 나온 낱말 */
  reveal(el, prog) {
    const w = el.children, n = Math.ceil(Math.max(0.001, prog) * w.length);
    for (let i = 0; i < w.length; i++) w[i].classList.toggle("on", i < n);
  },
};
