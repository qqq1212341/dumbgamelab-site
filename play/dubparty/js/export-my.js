"use strict";
/* 더빙 파티 — 내 장면 결과 영상의 그림. 손님 영상이 주인공이라 무대·간판 없이 화면을 채우고, 말하는 사람 얼굴 + 자막 + 두 파형만 얹는다(훅 띠·파형 = export-reel.js).
 * 세로 영상 = 화면 가득 · 가로 영상 = 훅 띠 바로 아래 폭에 맞추고 위아래는 같은 그림을 작게 뽑아 늘린 흐린 바탕. 굽기·소리·저장은 export.js 그대로. */
const ExportMy = {
  painter({ g, W, H, clip, film, faceOf, pop, wrap, act, party }) {
    const soft = [[18, 32], [54, 96], [180, 320]].map(([a, b]) => { const c = document.createElement("canvas"); c.width = a; c.height = b; return c; });   // 줄였다 차례로 늘린다 = 흐리게(사파리는 캔버스 blur 가 없다)
    const fw = film ? film.videoWidth : 3, fh = film ? film.videoHeight : 2, box = Reel.SCENE;
    const s = Math.min(W / fw, H / fh), w = fw * s, h = fh * s, x = (W - w) / 2, y = clip.tall ? (H - h) / 2 : Math.min(box.y + Math.max(0, (box.h - h) / 2), H - h);
    const base = clip.tall ? 716 : Math.max(box.y + 98, Math.min(y + h, box.y + box.h) - 78);   // 얼굴 줄 가운데
    let puff = 0;
    const words = (text, tx, ty, px, color, align) => {
      g.textAlign = align; g.font = pop(px); g.lineJoin = "round";
      g.lineWidth = px * 0.24; g.strokeStyle = "#141038"; g.strokeText(text, tx, ty); // shape-ok: 자막 글자 테
      g.fillStyle = color; g.fillText(text, tx, ty);
    };
    const paint = (t) => {
      if (film && film.readyState >= 2) {
        if (w < W - 2 || h < H - 2) {
          const c = Math.max(18 / fw, 32 / fh);
          soft[0].getContext("2d").drawImage(film, (18 - fw * c) / 2, (32 - fh * c) / 2, fw * c, fh * c);
          for (let i = 1; i < 3; i++) soft[i].getContext("2d").drawImage(soft[i - 1], 0, 0, soft[i].width, soft[i].height);
          g.drawImage(soft[2], 0, 0, W, H);
          g.fillStyle = "rgba(20,16,56,.45)"; g.fillRect(0, 0, W, H); // shape-ok: 흐린 바탕 위 어둠막
        }
        g.drawImage(film, x, y, w, h);
      }
      const line = clip.lines.filter((l) => t >= l.start - 0.1 && t <= l.end + 0.2).pop();
      const v = line && line.sound ? Scene.loud(line.sound.buffer, t - line.sound.at) : 0;
      puff += (v - puff) * 0.35;
      if (!line) return;
      const p = party.players[Party.speaker(line, act, party)], face = faceOf(p), right = clip.roles.findIndex((r) => r.id === line.role) % 2 === 1;
      const size = 190 * (1 + puff * 0.22), cx = right ? W - 160 : 106;   // 오른쪽 끝은 앱 단추 자리
      if (face) g.drawImage(face, cx - size / 2, base - size / 2, size, size);
      words(p.name, right ? cx - 112 : cx + 112, base + 56, 40, "#FFC93C", right ? "right" : "left");
      if (line.text) { g.font = pop(52); wrap(g, line.text, 600).forEach((row, i, all) => words(row, W / 2 - 10, Reel.SAY_Y + 18 + (i - (all.length - 1) / 2) * 56, all.length > 1 ? 46 : 52, "#FFC93C", "center")); }
      Reel.wave(g, line, t);
    };
    paint.logoAt = clip.tall ? [28, 312] : [x + 14, y + 14];   // 로고 자리 — 훅 띠 아래
    return paint;
  },
  /** 영상을 처음으로 감아 실제로 돌기 시작할 때까지 기다린다 → 벌써 흐른 초 */
  async roll(film, from) {
    if (!film) return 0;
    await MyMedia.seek(film, from);
    try { await film.play(); } catch (e) { return 0; }
    for (let i = 0; i < 100 && film.currentTime - from < 0.01; i++) await MyMedia.wait(20);
    return Math.max(0, Math.min(0.5, film.currentTime - from));
  },
};
