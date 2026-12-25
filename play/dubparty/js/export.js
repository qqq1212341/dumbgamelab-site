"use strict";
/* 더빙 파티 — 결과 영상 저장. 장면 컷 + 우리 목소리(막 하나) + 자막을 캔버스로 다시 돌려 MediaRecorder 로 굽는다(실시간 = 클립 길이).
 * 무료 = 오른쪽 아래 «더빙 파티» 간판 워터마크. 워터마크 없이 = 보상형(clean_save) · 젬 · 프리미엄(SOT §7 ③).
 * 소리는 스피커로 안 내고 MediaStreamDestination 으로만 보낸다(굽는 동안 조용). 그림은 전부 assets/img 파일(장면 컷·전구 테·간판). */
const Export = (() => {
  const W = 720, H = 1280;

  function supported() {
    return typeof MediaRecorder !== "undefined" && !!HTMLCanvasElement.prototype.captureStream;
  }
  function mime() {
    for (const m of ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"]) {
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m;
    }
    return "";
  }
  const img = (name) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = IMG(name); });

  const faceOf = (p) => "av-" + AVATARS[p.av].id;
  /* 영상 글꼴 = 화면과 같은 제목 글꼴(일본어·포르투갈어는 i18n 글꼴 — POP 에 한자·악센트가 없다) */
  const pop = (px) => `${px}px ${getComputedStyle(document.documentElement).getPropertyValue("--bz-pop").trim() || "'ONE Mobile POP', sans-serif"}`;

  /** 자막을 칸 너비에 맞춰 낱말에서 끊는다 — 두 줄이면 길이를 비슷하게 */
  function wrap(g, text, max) {
    if (g.measureText(text).width <= max) return [text];
    const words = text.split(" ");
    let best = [text], low = Infinity;
    for (let i = 1; i < words.length; i++) {
      const rows = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
      const wide = Math.max(...rows.map((x) => g.measureText(x).width));
      if (wide < low) { low = wide; best = rows; }
    }
    return best;
  }

  /** 굽기 → Blob. onProgress(0~1) */
  async function render({ clip, act = 0, watermark = true, onProgress }) {
    const adlib = P.adlib;
    const recording = line => adlib ? adlib.audio[line.id] : Party.take(line, act);
    const names = [...new Set(clip.cuts.flatMap((c) => Scene.lipImages(c.img))), "plaque", "frame", "bg-stage", ...P.players.map(faceOf), ...Audience.laughs.map((n) => "aud-" + n)];
    const pics = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await img(n)])));
    /* 움직이는 컷 영상 — 실시간으로 굽기 때문에 컷이 바뀔 때 감고 틀어 두면 그대로 그려진다 */
    const films = {};
    await Promise.all([...new Set(clip.cuts.filter((c) => c.vid).map((c) => c.vid))].map((n) => new Promise((ok) => {
      const v = document.createElement("video");
      v.muted = true; v.playsInline = true; v.preload = "auto";
      v.oncanplaythrough = () => ok(); v.onerror = () => { delete films[n]; ok(); };
      films[n] = v; v.src = VID(n); v.load();
      if (clip.my) setTimeout(ok, 6000);   // 손님 영상은 «끝까지 받음» 신호가 안 올 수 있다 — 아래 roll 이 실제로 도는지 본다
    })));
    if (clip.my && films[clip.id] && !films[clip.id].videoWidth) delete films[clip.id];
    let filmKey = "";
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
    const TAIL = laugh ? 2.2 : 0.3;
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
    if (laugh) { const s = c.createBufferSource(); s.buffer = laugh; s.connect(dest); s.start(Math.max(c.currentTime, t0 + clip.dur - 0.15)); srcs.push(s); }
    rec.start(200);

    const sw = W - 120, sh = Math.round(sw * 2 / 3), sx = 60, sy = 340;
    let puff = 0;
    const own = clip.my && ExportMy.painter({ g, W, H, clip, film: films[clip.id], faceOf: (p) => pics[faceOf(p)], pop, wrap, recording, act });
    const paintAt = (t, over = 0) => {
      if (own) { own(t); laughing(over); stamp(); return; }
      const bg = pics["bg-stage"];
      if (bg) { const s = Math.max(W / bg.width, H / bg.height); g.drawImage(bg, (W - bg.width * s) / 2, 0, bg.width * s, bg.height * s); }
      const line = over > 0.15 && laugh ? null : clip.lines.filter((l) => t >= l.start - 0.1 && t <= l.end + 0.2).pop();   // 겹치면 다음 대사가 이긴다
      const tk = line && recording(line);
      const v = tk && tk.buffer ? Scene.loud(tk.buffer, t - (tk.recAt - CONFIG.latency)) : 0;
      const now = Scene.cutOf(clip, t), fv = now.vid && films[now.vid];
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
      g.fillText(clip.title, W / 2, 240, W - 80);
      if (adlib) {
        g.font = pop(48);
        g.fillText(adlib.names[Number(t >= adlib.split)], W / 2, 145, W - 80);
        if (adlib.duel) g.fillText(__t('A vs B, 어느 쪽이 더 웃겨?'), W / 2, 850, W - 80);
      }
      if (line) {
        const p = !adlib && !(P.partners && P.partners[line.id]) && P.players[Party.speaker(line, act)];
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
        wrap(g, line.text, W - 150).forEach((row, i) => g.fillText(row, W / 2, sy + sh + 235 + i * 84));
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
    function stamp() {
      if (watermark && pics.plaque) {
        const ww = 300, wh = ww * 339 / 1134;
        g.globalAlpha = 0.9;
        g.drawImage(pics.plaque, W - ww - 24, H - wh - 40, ww, wh);
        g.fillStyle = "#FFF6D8";
        g.font = pop(34);
        g.fillText(__t('더빙 파티'), W - ww / 2 - 24, H - wh / 2 - 28);
        /* 설치로 오는 길 — 영상만 퍼져도(공유 글이 떨어져도) 주소가 남는다 */
        g.font = pop(22);
        g.textAlign = "right";
        g.fillText(CONFIG.shareLinkText, W - 24, H - 14);
        g.textAlign = "center";
        g.globalAlpha = 1;
      }
    }

    await new Promise((ok) => {
      const start = clip.my ? wall - early * 1000 : performance.now() + 150;
      const tick = () => {
        const t = Math.max(0, (performance.now() - start) / 1000);
        paintAt(Math.min(t, clip.dur), t - clip.dur);
        if (onProgress) onProgress(Math.min(1, t / (clip.dur + TAIL)));
        if (t >= clip.dur + TAIL) { ok(); return; }
        requestAnimationFrame(tick);
      };
      tick();
    });
    rec.stop();
    document.removeEventListener("visibilitychange", onHide);
    Object.values(films).forEach((f) => f.pause());
    srcs.forEach((s) => { try { s.stop(); } catch (e) { /* 끝남 */ } });
    const blob = await done;
    if (broke) return null;
    if (!blob.size) throw new Error("empty");
    return blob;
  }

  /* 워터마크 없이 — 한 번 낸 판은 공유 창을 닫거나 굽기가 실패해도 다시 받지 않는다. 열쇠 = 마지막 대사의 녹음(다시 녹음하면 새 판) */
  const cleaned = new WeakSet();
  function takeKey(clip) {
    const last = clip.lines[clip.lines.length - 1], tk = P.adlib ? P.adlib.audio[last.id] : Party.take(last, 0);
    return tk && (tk.original || tk.buffer) || null;
  }
  const paid = (clip) => { const k = takeKey(clip); return !!k && cleaned.has(k); };
  const pay = (clip) => { const k = takeKey(clip); if (k) cleaned.add(k); };

  /** 폰 공유 시트(파일) → 안 되면 내려받기 */
  async function deliver(blob, clip) {
    const ext = /mp4/.test(blob.type) ? "mp4" : "webm";
    const name = `dubparty-${clip.id}.${ext}`;
    try {
      const file = new File([blob], name, { type: blob.type });
      /* 글 = 클립 제목 + 설치 링크(받는 쪽 앱이 글을 버려도 영상 워터마크에 주소가 있다) */
      const text = __t('«{0}» 우리 목소리로 더빙했어 {1}', clip.title, CONFIG.shareUrl);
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

  return { supported, mime, render, deliver, paid, pay };
})();

/* 저장 화면 — 무료(워터마크) · 워터마크 없이(광고·젬·프리미엄) → 굽기 막대 → 공유 */
Object.assign(Screens, {
  save() {
    const clip = P.adlib ? P.adlib.movie : P.clip;
    const own = Export.paid(clip), prem = Shop.premium() || own;
    const adOk = ADS.ready() && !prem;
    let busy = false;   // 광고 기다림·굽기 중
    UI.show("save", __t('\n      {0}\n      <div class="body center">\n        {1}\n        <div class="save-col" id="saveCol">\n          {2}\n        </div>\n        <div class="save-prog" id="saveProg" hidden><div class="bar"><i id="saveFill" style="width:0%"></i></div><b id="savePct">0%</b></div>\n      </div>\n      <footer class="foot"><button class="btn btn-ghost" data-act="back" id="saveBack">커튼콜</button></footer>', UI.plaque(__t('결과 저장')), UI.marquee(`<img class="scene" src="${IMG(clip.cuts[0].img)}" alt="">
          <div class="scene-cap"><b>${UI.esc(clip.title)}</b><span class="chip">${UI.icon("clock")}0:${String(Math.round(clip.dur)).padStart(2, "0")}</span></div>`, "sm"), prem ? __t('<button class="btn btn-gold" data-act="clean">{0}<span>워터마크 없이 저장</span></button>', UI.icon("share"))
            : __t('{0}\n               <button class="btn btn-blue" data-act="cleanGem" {1}>{2}<span>{3} · 워터마크 없이</span></button>\n               <button class="btn btn-ghost" data-act="free">{4}<span>워터마크 넣고 저장</span></button>', adOk ? __t('<button class="btn btn-gold" data-act="cleanAd">{0}<span>광고 보고 워터마크 없이</span></button>', UI.icon("ad")) : "", state.gems >= SHOP.cost.clean ? "" : 'aria-disabled="true" data-why="gems"', UI.icon("gem"), SHOP.cost.clean, UI.icon("share"))), {
      back: () => { if (!busy) P.relay ? P.relay() : P.adlib ? Adlib.result() : Screens.curtain(); },
      clean: () => go(false, own ? "paid" : "premium"),
      /* 광고는 늦게 뜰 수 있다 — 기다리는 동안 다른 단추는 안 먹고, 그새 화면을 떠났으면 굽지 않는다(2026-12-13 오류 f2d3bbbd) */
      cleanAd: async () => {
        if (busy || !can()) return;
        busy = true;
        const ok = await ADS.rewarded("clean_save");
        busy = false;
        if (ok) { Export.pay(clip); go(false, "ad"); }
      },
      cleanGem: () => { if (!busy && can() && Shop.spend(SHOP.cost.clean, "clean_save")) { Export.pay(clip); go(false, "gems"); } },
      free: () => go(true, "free"),
    });
    const screen0 = UI.token();
    /** 못 만드는 기기면 값을 받기 전에 말한다 */
    function can() { if (Export.supported()) return true; UI.toast(__t('이 기기에선 영상을 못 만들어요')); return false; }
    async function go(watermark, how) {
      if (busy || UI.token() !== screen0 || !document.getElementById("saveCol")) return;
      if (!can()) return;
      busy = true;
      const here = UI.token();
      document.getElementById("saveCol").hidden = true;
      document.getElementById("saveProg").hidden = false;
      document.getElementById("saveBack").setAttribute("aria-disabled", "true");
      const fill = document.getElementById("saveFill"), pct = document.getElementById("savePct");
      const onProgress = (v) => { if (UI.token() === here) { fill.style.width = `${Math.round(v * 100)}%`; pct.textContent = `${Math.round(v * 100)}%`; } };
      let blob = null;
      try {
        for (let k = 0; k < 3 && !blob; k++) {
          while (document.hidden) await new Promise((ok) => document.addEventListener("visibilitychange", ok, { once: true }));
          blob = await Export.render({ clip, watermark, onProgress });
        }
      } catch (e) { Shop.track("result_fail", { how, why: String((e && (e.name || e.message)) || e).slice(0, 40) }); }
      if (!blob) {   // 못 구웠다 — 잠긴 화면에 가두지 않고 같은 자리에서 다시(낸 값은 그대로 산다)
        if (UI.token() !== here) return;
        Screens.save();
        UI.toast(__t('영상을 못 만들었어요. 다시 눌러 주세요'), 2600);
        return;
      }
      Shop.track("result_save", { how, watermark: watermark ? 1 : 0, bytes: blob.size });
      window.__dpExport = { size: blob.size, type: blob.type, watermark };   // 자율 QA 가 읽는다
      const r = await Export.deliver(blob, clip);
      if (P.adlib) funnelTrack("adlib_share", { result:r, mode:P.mode });
      if (UI.token() !== here) return;
      if (clip.my) funnelTrack("myclip_save", { result: r });
      UI.toast(r === "shared" ? __t('공유했어요') : r === "saved" ? __t('저장했어요') : __t('저장을 멈췄어요'));
      if (r === "cancelled" && !watermark) return Screens.save();   // 값을 낸 영상 — 바로 다시 보낼 수 있게 이 화면에 남는다
      P.relay ? P.relay() : P.adlib ? Adlib.result() : Screens.curtain();
    }
  },
});
