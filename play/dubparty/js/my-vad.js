"use strict";
/* 더빙 파티 — 말하는 자리 찾기. 손님 영상에서 뽑은 소리(모노 PCM) → 녹음할 줄 몇 개. 이 폰 안에서만 돈다(학습 모델 없음 · 15초에 수십 ms).
 * 자 = 사람 목소리 대역(250~3400Hz) 20ms 세기. 문턱은 그 자리 앞뒤 2초의 바닥을 따라간다 — 배경음이 깔려도 그 위로 솟은 데만 말로 본다.
 * 줄은 적을수록 끝까지 한다(12-29 실측: 한 줄 14명 중 5명 · 셋 넘으면 12명 중 1명이 녹음을 마쳤다) — 그래서 세 줄까지로 묶는다.
 * 잰 자리 = qa/myclip-vad.mjs */
const MyVad = (() => {
  const HOP = 0.02, LINES = 3, LONG = 6, SHORT = 0.9, SLIDE = 0.27, NEAR = 4;

  const rank = (arr, q) => { const s = Float32Array.from(arr).sort(); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; };
  /** 8kHz 쯤으로 줄인 소리 */
  function thin(pcm, rate) {
    const k = Math.max(1, Math.round(rate / 8000)), x = new Float32Array(Math.floor(pcm.length / k));
    for (let i = 0, at = 0; i < x.length; i++) { let s = 0; for (let q = 0; q < k; q++) s += pcm[at++]; x[i] = s / k; }
    return { x, r: rate / k };
  }
  /** 20ms 마다 목소리 대역 세기(dB) */
  function levels(x, r) {
    const hop = Math.round(r * HOP), n = Math.floor(x.length / hop), out = new Float32Array(n);
    const a = Math.exp(-2 * Math.PI * 250 / r);   // 낮은 소리(웅웅거림·베이스) 걷기 — 1차 두 번
    let x1 = 0, y1 = 0, z1 = 0;
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let j = i * hop; j < (i + 1) * hop; j++) {
        const v = x[j], y = a * (y1 + v - x1), z = a * (z1 + y - y1);
        x1 = v; y1 = y; z1 = z;
        s += z * z;
      }
      out[i] = 10 * Math.log10(s / hop + 1e-9);
    }
    return out;
  }
  /** 그 자리의 목소리 높이(Hz · 70~400) — 한 음으로 안 들리면 0 */
  function pitch(x, r, mid) {
    const N = Math.round(r * 0.05), a = Math.round(mid - N / 2), lo = Math.floor(r / 400), hi = Math.ceil(r / 70);
    if (a < 0 || a + N > x.length) return 0;
    const like = (L) => { let c = 0, e1 = 1e-9, e2 = 1e-9; for (let i = a; i + L < a + N; i += 2) { const p = x[i], q = x[i + L]; c += p * q; e1 += p * p; e2 += q * q; } return c / Math.sqrt(e1 * e2); };
    let best = 0, lag = 0;
    for (let L = lo; L <= hi; L += L < 45 ? 1 : 2) { const v = like(L); if (v > best) { best = v; lag = L; } }   // 낮은 소리는 두 칸씩 훑고
    let before = like(lag - 1), after = like(lag + 1);
    if (after > best) { before = best; best = after; lag++; after = like(lag + 1); } else if (before > best) { after = best; best = before; lag--; before = like(lag - 1); }   // 옆칸까지 맞춘다
    if (best < 0.7) return 0;
    const bend = before - 2 * best + after;
    return r / (lag + (bend < -1e-6 ? 0.5 * (before - after) / bend : 0));
  }

  /** 말이 난 구간 [[시작, 끝]…](초) — 못 찾으면 [].
   *  세기만 보면 배경음도 말이 된다. 사람 말은 높이가 쉬지 않고 미끄러지고 악기 음은 서 있다 → 앞뒤 0.3초에서 «미끄러지는» 칸이 충분한 자리만 말로 친다
   *  (잰 값: 말 41~66% · 음악 11곡 0~18%). 조용한 데서 툭툭 나는 소리(짖기·웃음)는 높이를 안 따진다. */
  function speech(pcm, rate) {
    const { x, r } = thin(pcm, rate), lv = levels(x, r), n = lv.length, hop = Math.round(r * HOP);
    if (n < 10) return [];
    const top = rank(lv, 0.95);
    if (top < -55 || top - rank(lv, 0.1) < 5) return [];   // 조용하거나 내내 같은 세기
    const W = 100, on = new Uint8Array(n), slide = new Uint8Array(n);
    let live = false, floor = 0, p0 = 0;
    for (let i = 0; i < n; i++) {
      if (i % 5 === 0) floor = Math.min(top - 8, rank(lv.subarray(Math.max(0, i - W), Math.min(n, i + W)), 0.12));
      const span = top - floor;
      live = lv[i] > (live ? Math.max(floor + Math.max(3, span * 0.22), top - 32) : Math.max(floor + Math.max(5, span * 0.4), top - 26));
      on[i] = live ? 1 : 0;
      const p = live ? pitch(x, r, (i + 0.5) * hop) : 0, step = p && p0 ? Math.abs(Math.log2(p / p0)) * 12 : 0;
      slide[i] = step > 0.12 && step < 2 ? 1 : 0;
      p0 = p;
    }
    const human = (i) => { let s = 0, m = 0; for (let j = Math.max(0, i - 15); j <= Math.min(n - 1, i + 15); j++) if (on[j]) { m++; s += slide[j]; } return s >= 3 && s / m >= SLIDE; };
    const runs = (hit) => { const out = []; for (let i = 0; i < n; i++) { if (!hit(i)) continue; const last = out[out.length - 1]; if (last && i - last[1] <= 15) last[1] = i + 1; else out.push([i, i + 1]); } return out; };
    /* 소리 덩이의 절반이 사람 말이면 덩이를 통째로(말머리의 자음은 높이가 없다), 아니면 — 음악에 묻힌 말 — 말인 데만.
     * 사람 말이 한 번 잡혔으면 그만큼 큰 소리도 말로 친다(또박또박 평평하게 읽는 말은 높이가 덜 미끄러진다) */
    const sparse = top - rank(lv, 0.5) > 25, said = Uint8Array.from(on, (v, i) => (v && human(i) ? 1 : 0)), out = [];
    const voice = lv.filter((v, i) => said[i]), loud = voice.length >= 30 ? rank(voice, 0.5) - NEAR : Infinity;
    const near = (i) => { let s = 0, m = 0; for (let j = Math.max(0, i - 5); j <= Math.min(n - 1, i + 5); j++) { s += lv[j]; m++; } return s / m >= loud; };
    for (let i = 0; i < n; i++) if (on[i] && !said[i] && near(i)) said[i] = 2;
    for (const [a, b] of runs((i) => on[i])) {
      let m = 0;
      for (let i = a; i < b; i++) m += said[i] ? 1 : 0;
      if (sparse || m / (b - a) >= 0.5) out.push([a, b]);
      else out.push(...runs((i) => i >= a && i < b && said[i]).filter(([c, d]) => d - c >= 35).map(([c, d]) => [Math.max(a, c - 8), Math.min(b, d + 8)]));
    }
    return out.filter(([a, b]) => b - a >= 9).map(([a, b]) => [a * HOP, b * HOP]);
  }

  /** 구간 안에서 가장 조용한 자리(양 끝 1/4 은 뺀다) */
  function dip(lv, a, b) {
    const i0 = Math.floor((a + (b - a) / 4) / HOP), i1 = Math.floor((b - (b - a) / 4) / HOP);
    let best = Infinity, at = (a + b) / 2;
    for (let i = i0; i < i1; i++) { let s = 0; for (let j = -3; j <= 3; j++) s += lv[i + j] === undefined ? -90 : lv[i + j]; if (s < best) { best = s; at = (i + 0.5) * HOP; } }
    return at;
  }

  /** 녹음할 줄 [{start, end}…] + 어떻게 정했나(how: speech·whole·mute) */
  function lines(pcm, rate, dur) {
    const whole = (how) => ({ how, found: 0, lines: [{ start: 0, end: dur }] });
    if (!pcm) return whole("mute");
    const heard = speech(pcm, rate);
    if (!heard.length) return whole("whole");
    const found = heard.length, L = heard.map(([a, b]) => [Math.max(0, a - 0.1), Math.min(dur, b + 0.16)]);
    for (let i = 1; i < L.length; i++) if (L[i][0] < L[i - 1][1]) L[i][0] = L[i - 1][1] = (L[i][0] + L[i - 1][1]) / 2;
    /* 붙이기 — 틈이 짧은 것부터. 붙여서 길어지는 짝은 뒤로 미룬다 */
    for (;;) {
      let at = -1, best = Infinity;
      for (let i = 0; i + 1 < L.length; i++) {
        const gap = L[i + 1][0] - L[i][1], cost = gap + Math.max(0, L[i + 1][1] - L[i][0] - LONG);
        if (cost < best) { best = cost; at = i; }
      }
      if (at < 0 || (L.length <= LINES && best > 0.35)) break;
      L[at][1] = Math.max(L[at][1], L[at + 1][1]);
      L.splice(at + 1, 1);
    }
    /* 나누기 — 쉼 없이 긴 말은 가장 조용한 자리에서 */
    const t = thin(pcm, rate), lv = levels(t.x, t.r);
    while (L.length < LINES) {
      const at = L.findIndex(([a, b]) => b - a > LONG);
      if (at < 0) break;
      const [a, b] = L[at], c = dip(lv, a, b);
      L.splice(at, 1, [a, c], [c, b]);
    }
    /* 너무 짧은 줄은 뒤로 늘려 말할 틈을 준다 */
    L.forEach((l, i) => { const lack = SHORT - (l[1] - l[0]); if (lack > 0) { l[1] = Math.min(L[i + 1] ? L[i + 1][0] : dur, l[1] + lack); l[0] = Math.max(i ? L[i - 1][1] : 0, Math.min(l[0], l[1] - SHORT)); } });
    return { how: "speech", found, lines: L.map(([start, end]) => ({ start, end })) };
  }
  return { lines, speech };
})();
