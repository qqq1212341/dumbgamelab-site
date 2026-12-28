"use strict";
/* 더빙 파티 — 내 장면 결과 영상의 그림. 손님 영상이 주인공이라 무대·간판 없이 화면을 채우고, 말하는 사람 얼굴 + 파형 + 자막만 얹는다.
 * 세로 영상 = 화면 가득 · 가로 영상 = 폭에 맞추고 위아래는 같은 그림을 작게 뽑아 늘린 흐린 바탕. 굽기·소리·저장은 export.js 그대로. */
const ExportMy = {
  painter({ g, W, H, clip, film, faceOf, pop, wrap, recording, act, party }) {
    const soft = [[18, 32], [54, 96], [180, 320]].map(([a, b]) => { const c = document.createElement("canvas"); c.width = a; c.height = b; return c; });   // 줄였다 차례로 늘린다 = 흐리게(사파리는 캔버스 blur 가 없다)
    const fw = film ? film.videoWidth : 3, fh = film ? film.videoHeight : 2;
    const s = Math.min(W / fw, H / fh), w = fw * s, h = fh * s, x = (W - w) / 2, y = clip.tall ? (H - h) / 2 : Math.max(0, H * 0.4 - h / 2);
    const base = clip.tall ? H - 250 : Math.min(H - 330, y + h + 150);   // 얼굴 줄 가운데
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
      if (clip.named) words(clip.title, W / 2, clip.tall ? 96 : Math.max(96, y - 48), 52, "#FFC93C", "center");
      const line = clip.lines.filter((l) => t >= l.start - 0.1 && t <= l.end + 0.2).pop();
      const tk = line && recording(line), at = tk && tk.buffer ? t - (tk.recAt - CONFIG.latency) : 0;
      const v = tk && tk.buffer ? Scene.loud(tk.buffer, at) : 0;
      puff += (v - puff) * 0.35;
      if (!line) return;
      const p = party.players[Party.speaker(line, act, party)], face = faceOf(p), right = clip.roles.findIndex((r) => r.id === line.role) % 2 === 1;
      const size = 190 * (1 + puff * 0.22), cx = right ? W - 120 : 120;
      if (face) g.drawImage(face, cx - size / 2, base - size / 2, size, size);
      words(p.name, right ? cx - 118 : cx + 118, base - 22, 38, "#FFC93C", right ? "right" : "left");
      if (tk && tk.buffer) {
        g.fillStyle = "#FF5A6E";
        for (let k = 0; k < 18; k++) {
          const bh = 6 + Scene.loud(tk.buffer, at - (17 - k) * 0.05) * 44;
          g.fillRect(right ? cx - 118 - (k + 1) * 14 + 5 : cx + 118 + k * 14, base + 26 - bh / 2, 9, bh); // shape-ok: 목소리 데이터 막대(파형 표시)
        }
      }
      if (line.text) { g.font = pop(56); wrap(g, line.text, W - 90).forEach((row, i, all) => words(row, W / 2, clip.tall ? base - 130 - (all.length - 1 - i) * 70 : base + 150 + i * 70, 56, "#FFFFFF", "center")); }
    };
    paint.logoAt = clip.tall ? [28, 190] : [x + 16, y + 16];   // 로고 자리 — 세로 영상은 앱 위쪽 단추 아래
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
