"use strict";
/* 더빙 파티 — 결과 영상의 짜임. 틱톡 더빙 영상의 틀을 따른다(잰 것 = ~/.dgl-vault/rea/dubbing-viral-refs):
 *   흰 띠 훅이 첫 프레임부터 끝까지 같은 자리 · 장면은 화면 폭 가득 · 대사마다 원음 파형(자홍)에 내 파형(하늘)이 차오르며 겹친다.
 * 한 줄 더빙 = 원작 한 줄 → 상대가 던지는 말 + 내 목소리. 굽기가 실시간이라 영상이 길면 굽는 동안 나간다 — 장면 전체를 다시 틀지 않는다.
 * 시간표(plan)와 그림 부품(band·tag·wave)만 여기 있고, 굽기·소리·저장은 export.js 가 한다. */
const Reel = (() => {
  /* 720×1280 에서 틱톡·릴스·쇼츠가 안 가리는 칸 — 위 190 · 아래 280 · 오른쪽 단추 줄은 y 410 아래 95px */
  const BAND_Y = 238, SCENE = { x: 0, y: 298, w: 720, h: 480 }, WAVE = { x: 110, y: 914, w: 480, h: 92 }, SAY_Y = 846;
  const ORIG = "#FF35D0", MINE = "#2CE0F5", INK = "#141038";
  const SANS = "system-ui, -apple-system, Roboto, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Noto Sans JP', sans-serif";
  const COLS = 120;

  const span = (s) => { const v = s && AudioKit.voiceSpan(s.buffer); return v && { on: s.at + v.on, off: s.at + v.off }; };

  /** 파형 두 겹(가장 큰 값·평균) — 창 [a, b] 를 COLS 칸으로 */
  function shape(s, a, b) {
    if (!s) return null;
    const d = s.buffer.getChannelData(0), r = s.buffer.sampleRate, step = (b - a) / COLS, out = [];
    let top = 0.02;   // 이보다 조용하면 소음 — 키우지 않는다
    for (let i = 0; i < COLS; i++) {
      const p = Math.max(0, Math.floor((a + i * step - s.at) * r)), q = Math.min(d.length, Math.floor((a + (i + 1) * step - s.at) * r));
      let m = 0, sum = 0, n = 0;
      for (let j = p; j < q; j += 3) { const v = Math.abs(d[j]); if (v > m) m = v; sum += v * v; n++; }
      out.push([m, n ? Math.sqrt(sum / n) : 0]);
      top = Math.max(top, m);
    }
    return out.map(([m, e]) => [m / top, Math.min(1, e * 1.5 / top)]);
  }

  /** 줄마다 { 소리, 원음, 내 목소리인가, 파형 } 을 붙인다. at = 영상 시각 */
  function dress(line, { sound = null, ref = null, own = false }) {
    const spans = [span(ref), span(own ? sound : null), span(sound)].filter(Boolean);
    const a = spans.length ? Math.min(...spans.map((s) => s.on)) - 0.08 : line.start, b = spans.length ? Math.max(...spans.map((s) => s.off)) + 0.08 : line.end;
    return { ...line, sound, own, wave: sound || ref ? { a, b: Math.max(b, a + 0.6), ref: shape(own ? ref : sound, a, Math.max(b, a + 0.6)), mine: own ? shape(sound, a, Math.max(b, a + 0.6)) : null } : null };
  }
  const heard = (tk, off = 0) => (tk && tk.buffer ? { buffer: tk.buffer, at: tk.recAt - CONFIG.latency + off } : null);

  /** 한 줄 더빙 — 원작 한 줄(원음이 없으면 건너뛴다) → 상대 말 + 내 말 */
  function quick(clip, party, act, original) {
    const last = clip.lines[clip.lines.length - 1], lead = clip.lines[clip.lines.length - 2];
    const take = heard(Party.take(last, act, party)), orig = original && { buffer: original, at: last.start };
    const o = span(orig), m = span(take), parts = [];
    if (o) parts.push({ from: Math.max(0, o.on - 0.12), to: o.off + 0.22, orig: true, lines: [[last, { sound: orig }]] });
    parts.push({
      from: Math.max(0, lead.start - 0.05), to: Math.max(o ? o.off : last.end, m ? m.off : 0) + 0.2,
      lines: [[lead, { sound: heard(Party.take(lead, act, party)) }], [last, { sound: take, ref: orig, own: true }]],
    });
    const movie = { ...clip, cuts: [], lines: [], dur: 0 };
    for (const p of parts) {
      const off = movie.dur - p.from, move = (s) => s && { ...s, at: s.at + off, from: movie.dur, to: p.to + off }, soon = clip.cuts.find((c) => c.t > p.from && c.t < p.from + 0.6), first = soon || Scene.cutOf(clip, p.from);   // 말하는 사람 컷이 곧 오면 그 그림부터 — 첫 프레임에 딴 사람이 서지 않는다
      movie.cuts.push({ ...first, t: movie.dur, from: Math.max(0, p.from - first.t) });
      for (const c of clip.cuts) if (c.t > p.from && c.t < p.to && c !== first) movie.cuts.push({ ...c, t: c.t + off });
      for (const [l, v] of p.lines) movie.lines.push(dress({ ...l, id: `${p.orig ? "o" : "m"}-${l.id}`, start: (l === p.lines[0][0] ? p.from : l.start) + off, end: Math.min(l.end, p.to) + off }, { ...v, sound: move(v.sound), ref: move(v.ref) }));
      movie.dur += p.to - p.from;
      if (p.orig) movie.split = movie.dur;
    }
    return movie;
  }

  /** 구울 시간표 — 장면(clip)과 같은 모양 + 줄마다 소리·파형 */
  async function plan(clip, party, act = 0) {
    const a = party.adlib;
    if (a) {   // 애드리브·이어 더빙 — 원작과 다른 말이라 원음 파형을 겹치지 않는다
      const own = (l) => !!party.relay || (l.role === a.original.lines[a.original.lines.length - 1].role && l.id.endsWith("-" + a.original.lines[a.original.lines.length - 1].id) && a.order[+l.id[0]] >= 0);
      return { ...clip, split: party.relay ? 0 : a.split, lines: clip.lines.map((l) => dress(l, { sound: heard(a.audio[l.id]), own: own(l) })) };
    }
    if (party.quick && party.partners && clip.lines.length > 1) return quick(clip, party, act, await AudioKit.loadGuide(clip.id, clip.lines[clip.lines.length - 1].id));
    const refs = await Promise.all(clip.lines.map((l) => AudioKit.loadGuide(clip.id, l.id)));
    return { ...clip, lines: clip.lines.map((l, i) => { const own = !(party.partners && party.partners[l.id]); return dress(l, { sound: heard(Party.take(l, act, party)), ref: refs[i] && { buffer: refs[i], at: l.start }, own }); }) };
  }

  const hook = (clip) => (clip.my && !clip.named ? __t('이 장면 내가 더빙해 봄') : __t('“{0}” 내가 더빙해 봄', __t(clip.title)));

  /** 훅 띠 — 흰 바탕 검은 글씨. 길면 두 줄, 그래도 길면 글자를 줄인다 */
  function band(g, W, text, wrap) {
    const max = 600;
    let px = 46;
    const font = (n) => { g.font = `800 ${n}px ${SANS}`; };
    font(px);
    let rows = [text];
    if (g.measureText(text).width > max) { px = 40; font(px); rows = wrap(g, text, max); }
    let wide = Math.max(...rows.map((r) => g.measureText(r).width));
    if (wide > max) { px = Math.floor(px * max / wide); font(px); wide = Math.max(...rows.map((r) => g.measureText(r).width)); }
    const lh = px * 1.2, h = rows.length * lh + 20, w = wide + 44;
    g.fillStyle = "#FFFFFF";
    g.beginPath(); g.roundRect((W - w) / 2, BAND_Y - h / 2, w, h, 12); g.fill(); // shape-ok: 훅 글 바탕 띠(글자 칸)
    g.fillStyle = "#0B0B0B"; g.textAlign = "center"; g.textBaseline = "middle";
    rows.forEach((r, i) => g.fillText(r, W / 2, BAND_Y + (i - (rows.length - 1) / 2) * lh + px * 0.04));
    g.textBaseline = "alphabetic";
  }

  /** 지금 누구 목소리인가 — 파형과 같은 색 */
  function tag(g, text, color, right, y, font) {
    g.font = font(42); g.textAlign = "center";
    const w = Math.min(330, g.measureText(text).width) + 40;
    g.fillStyle = color;
    g.beginPath(); g.roundRect(right - w, y, w, 64, 16); g.fill(); // shape-ok: 목소리 이름표(글자 칸 · 파형 색)
    g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); // shape-ok: 이름표 테
    g.fillStyle = INK; g.fillText(text, right - w / 2, y + 47, 330);
  }

  /** 겹친 파형 상자 — 원음은 처음부터 다 보이고, 내 목소리는 지나간 만큼만 차오른다. 겹친 자리는 밝아진다 */
  function wave(g, line, t, box = WAVE) {
    const w = line && line.wave;
    if (!w) return;
    const { x, y, w: bw, h: bh } = box, mid = y + bh / 2, k = Math.max(0, Math.min(1, (t - w.a) / (w.b - w.a))), pad = 6, in0 = x + pad, inw = bw - pad * 2;
    g.save();
    g.beginPath(); g.roundRect(x, y, bw, bh, 14); g.fillStyle = "#050409"; g.fill(); // shape-ok: 파형 칸
    g.lineWidth = 6; g.strokeStyle = "#8FEBF7"; g.stroke(); // shape-ok: 파형 칸 테
    g.clip();
    g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(in0, mid - 1, inw, 2); // shape-ok: 파형 가운데 줄
    g.globalCompositeOperation = "lighter";
    const cw = inw / COLS, draw = (rows, color, upto) => {
      if (!rows) return;
      g.fillStyle = color;
      for (const [i, alpha] of [[0, 0.45], [1, 0.85]]) {
        g.globalAlpha = alpha;
        for (let c = 0; c < COLS && c / COLS < upto; c++) { const h = rows[c][i] * (bh - 18); if (h > 1.5) g.fillRect(in0 + c * cw, mid - h / 2, cw + 0.6, h); } // shape-ok: 목소리 데이터(파형)
      }
    };
    draw(w.ref, ORIG, 1);
    draw(w.mine, MINE, k);
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    g.fillStyle = "#FF3B30"; g.fillRect(in0 + inw * k - 2, y, 4, bh); // shape-ok: 지금 자리
    g.restore();
  }

  return { plan, hook, band, tag, wave, SCENE, SAY_Y, ORIG, MINE };
})();
