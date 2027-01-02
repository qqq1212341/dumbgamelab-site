"use strict";
/* 더빙 파티 — 녹음실. 장면 + 대사 줄(원래 속도로 차오름) + 원음 파형·진행 선 + 원음 듣기 · 녹음 · 다시 녹음.
 * 남 목소리는 여기서 안 들린다 — 내 테이크만 바로 다시 들려준다(시사 때 처음 다 같이 듣는다). */
Object.assign(Screens, {
  booth(i, k) {
    const p = P.players[i];
    const lines = Party.linesOf(i);
    const line = lines[k];
    const role = Party.role(line.role);
    const clip = P.clip;
    const take = P.takes[i][line.id];
    const last = k === lines.length - 1;
    const left = P.retries[i];
    const solo = P.mode === "solo";
    /* 게임 UI 문법(docs/UI-DIRECTION.md) — 사물 장식 없음 · 두꺼운 게임 글꼴(테+그림자) · 채도 높은 두툼한 단추 · 녹음 중엔 장면·대사·키만 */
    const gl = (n) => `<i class="gw"><span class="gl gl-${n}" aria-hidden="true"></span></i>`;
    /* 값을 치르는 길은 그릴 때 정하고 누를 때 그대로 따른다 — 따로 물으면 «광고 보고 +3»을 눌렀는데 젬이 나갔다 */
    const moreBy = Shop.premium() ? "free" : ADS.ready() ? "ad" : "gems";
    const moreLabel = moreBy === "free" ? __t('다시 녹음 +3') : moreBy === "ad" ? __t('광고 보고 +3') : __t('젬 {0} · +3', SHOP.cost.retry3);
    UI.show("booth", __t('\n      <header class="bz-head">\n        <div class="bz-who">{0}<b class="bz-name">{1}</b></div>\n        <span class="bz-count" aria-label="대사 {2}/{3}">{4}<b>{5}</b>/{6}</span>\n      </header>\n      <div class="bz-body">\n        <div class="bz-vf"><div class="bz-vf-in">\n          <img class="scene" id="sceneImg" src="{7}" alt="">\n          <div class="bz-hud"><span class="rec" id="recTag" hidden>REC</span><span class="time" id="timeTag">{8} / {9}</span></div>\n        </div></div>\n        <div class="bz-card">\n          <div class="bz-line" id="lineText"><span class="lt-base">{10}</span><span class="lt-fill" id="lineFill">{11}</span></div>\n          <canvas class="bz-wave" id="wave" width="684" height="96"></canvas>\n        </div>\n      </div>\n      <div class="bz-deck">\n        <button class="bz-key blue" data-act="guide" aria-label="원음 듣기"><span class="bz-btn">{12}</span><span class="bz-lab">원음 듣기</span></button>\n        <button class="bz-rec" data-act="rec" id="recBtn"><span class="bz-rec-cap"><img src="{13}" alt="">{14}</span><span class="bz-lab" id="recLabel">{15}</span></button>\n        {16}\n      </div>\n      <footer class="bz-foot">\n        {17}\n        <span class="bz-score {18}" id="scoreChip"><i>타이밍</i><b>{19}</b></span>\n        <button class="bz-next" data-act="next" {20}>{21}{22}</button>\n      </footer>', UI.av(p), solo ? UI.esc(role.name) : UI.esc(p.name), k + 1, lines.length, P.daily ? __t('오늘의 대사 ') : "", k + 1, lines.length, IMG(Scene.cutAt(clip, line.start)), UI.fmt(line.start), UI.fmt(clip.dur), UI.esc(line.text || __t("마음대로 말해 보세요")), UI.esc(line.text || __t("마음대로 말해 보세요")), gl("speaker"), IMG("rec-key"), gl(take ? "play" : "mic"), take ? __t('다시 듣기') : __t('녹음'), take && left <= 0
          ? `<button class="bz-key green" data-act="more"><span class="bz-btn">${gl("retry")}</span><span class="bz-lab">${moreLabel}</span></button>`
          : __t('<button class="bz-key orange" data-act="retry" {0}><span class="bz-btn">{1}<b class="bz-badge">{2}</b></span><span class="bz-lab">다시 찍기</span></button>', !take || left <= 0 ? 'aria-disabled="true"' : "", gl("retry"), left), __t('<button class="bz-back" data-act="quit">뒤로</button>'), take ? "" : "dim", take ? Math.round(take.score * 100) + "%" : "--", take ? "" : 'aria-disabled="true"', P.quick ? __t('시사 시작') : last ? __t('완료') : __t('다음 대사'), gl("next")), {
      guide: () => booth.guide(),
      back: leave,
      quit: leave,
      voice: (el) => {
        if (recording || !take) return;
        Scene.stop();
        busy = guiding = false;
        if (!take.original) take.original = take.buffer;
        take.effect = el.dataset.voice;
        take.buffer = AudioKit.voice(take.original, take.effect);
        for (const b of voices.children) b.setAttribute("aria-pressed", String(b === el));
        booth.preview();
      },
      rec: () => (P.takes[i][line.id] ? booth.preview() : booth.record()),
      retry: () => {
        if (recording || !P.takes[i][line.id] || P.retries[i] <= 0) return;
        booth.record();
      },
      /* 다시 녹음을 다 썼다 — 보상형 +3(프리미엄은 광고 없이) · 광고가 없으면 젬 */
      more: async () => {
        if (busy) return;
        if (moreBy === "gems") { if (!Shop.spend(SHOP.cost.retry3, "retry3")) { UI.toast(__t('젬이 모자라요')); return; } }
        else {
          const ok = await ADS.rewarded("retry3");
          if (UI.token() !== here0) return;
          if (!ok) { if (!ADS.ready()) Screens.booth(i, k); return; }   // 광고가 없다 — 단추가 젬으로 바뀐다
        }
        P.retries[i] += 3;
        Screens.booth(i, k);
        UI.toast(__t('다시 녹음 +3'));
      },
      next: () => {
        if (recording) return;
        if (P.adlib) Adlib.recorded();
        else if (last) Game.doneTurn(i);
        else Screens.booth(i, k + 1);
      },
    });

    const img = document.getElementById("sceneImg");
    const fill = document.getElementById("lineFill");
    const timeTag = document.getElementById("timeTag");
    const recTag = document.getElementById("recTag");
    const wave = document.getElementById("wave");
    // 첫 대사도 꼬박 한 박자 준비한다. 듣기는 장면 시작 전의 무음을 건너뛴다.
    const pre = line.start - CONFIG.preRoll;
    const end = Math.min(clip.dur, line.end + CONFIG.postRoll);
    let peaks = new Array(36).fill(0.15);
    let cue = { on: line.start, off: line.end };   // 말할 구간 — 글자가 차오르는 구간 = 점수가 보는 구간
    let busy = false, recording = false, activeRec = null;
    function leave() {
      if (recording) {
        if (activeRec) activeRec.stop();
        AudioKit.releaseMic();
        Screens.booth(i, k);
        return;
      }
      if (P.daily) return Screens.daily();
      if (P.mode === "room") return RoomPlay.leave();
      if (k) return Screens.booth(i, k - 1);
      if (P.adlib) return Adlib.menu(P.adlib.original);
      if (P.dare && P.dare.duel) return Duel.versus(P.dare);   // 바로 대결 — 상대 화면으로
      if (P.dare) return Dare.board({ ...P.dare, tk: null });
      if (P.quick) return Game.home();
      if (clip.my && !clip.pub) return Maker.shelf(clip.id);   // 고치기·이름·지우기가 있는 자리
      if (solo) return Screens.clips();
      Screens.handoff(i);
    }

    /* 알아서 찾은 줄이 안 맞으면 여기서 고친다(첫 녹음 전에만) */
    if (clip.my && !clip.pub && solo && !k && !take) {
      const fix = document.createElement("button");
      fix.className = "chip chip-btn chip-soft my-fix";
      fix.textContent = __t("고치기");
      fix.addEventListener("click", () => { if (!recording) { Scene.stop(); Maker.edit(clip.id); } });
      UI.root().querySelector(".bz-hud").append(fix);
    }

    if (P.adlib) {
      document.getElementById("scoreChip").remove();
      UI.root().querySelector('[data-act="next"]').textContent = __t('완료');
    }
    /* 다음에 내가 할 말 — 미리 준비하게 대사 밑에 한 줄. 배역이 바뀌면 누구 말인지도 보인다 */
    const up = lines[k + 1];
    if (up && up.text) {
      const who = Party.role(up.role);
      const peek = document.createElement("p");
      peek.className = "bz-peek";
      peek.innerHTML = `<span class="gl gl-next" role="img" aria-label="${__t('다음 대사')}"></span><span class="bz-peek-t">${solo && up.role !== line.role ? `<i>${UI.esc(who.name)}</i>` : ""}${UI.esc(up.text)}</span>`;
      document.getElementById("lineText").after(peek);
    }

    const voices = document.createElement("div");
    if (take && P.mode !== "room") {
      voices.className = "bz-voices";
      voices.innerHTML = [["plain", __t('녹음한 대사')], ["hamster", __t('햄찌')], ["alien", __t('외계인')]]
        .map(([id, label]) => `<button data-act="voice" data-voice="${id}" aria-pressed="${(take.effect || "plain") === id}">${UI.esc(label)}</button>`).join("");
      wave.hidden = true;
      wave.after(voices);
    }

    const signal = document.createElement("div");
    signal.className = "bz-signal";
    signal.hidden = true;
    signal.setAttribute("role", "status");
    wave.before(signal);
    const ready = __t('대기'), speak = __t('시작'), finish = __t('끝');
    function showSignal(phase, text) {
      if (signal.dataset.phase === phase) return;
      if (wave.classList.contains("live")) { wave.classList.remove("live"); wave.hidden = !!take; }
      signal.hidden = false;
      signal.dataset.phase = phase;
      signal.textContent = text;
    }

    // 위는 원음, 아래는 내 목소리. 일찍 말한 구간도 잘리지 않게 양쪽을 같은 자로 잰다.
    function showTiming() {
      const mine = takeSpan(take);
      const start = Math.min(cue.on, mine ? mine.on : cue.on) - 0.2;
      const stop = Math.max(cue.off, mine ? mine.off : cue.off) + 0.2;
      const track = (icon, span) => {
        const bar = span
          ? `<b style="margin-left:${100 * (span.on - start) / (stop - start)}%;width:${100 * (span.off - span.on) / (stop - start)}%"></b>`
          : `<strong>×</strong>`;
        return `${gl(icon)}<div class="bz-track">${bar}</div>`;
      };
      const comparison = document.createElement("div");
      comparison.className = "bz-comparison";
      comparison.innerHTML = track("speaker", cue) + track("mic", mine);
      wave.hidden = true;
      wave.after(comparison);
    }

    function drawWave(t) {
      const g = wave.getContext("2d");
      const W = wave.width, H = wave.height, n = peaks.length, bw = W / n;
      const prog = Math.max(0, Math.min(1, (t - line.start) / (line.end - line.start)));
      g.clearRect(0, 0, W, H);
      /* 게임 문법 — 두툼한 둥근 막대(칸 폭 60%) · 지난 몫은 녹음 빨강 + 남색 테 · 남은 몫은 진한 보라(흰 카드에서도 말할 자리가 보인다) · 진행 선 = 남색 둥근 막대 */
      const bar = Math.max(6, bw * 0.6);
      for (let j = 0; j < n; j++) {
        const h = Math.max(bar, peaks[j] * (H - 10));
        const x = j * bw + (bw - bar) / 2, y = (H - h) / 2;
        const done = (j + 0.5) / n < prog;
        g.beginPath();
        g.roundRect(x, y, bar, h, bar / 2); // shape-ok: 원음 파형 막대
        g.fillStyle = done ? "#F2323A" : "#7D71DC";
        g.fill();
        if (done) { g.lineWidth = 2; g.strokeStyle = "#141038"; g.stroke(); }
      }
      g.beginPath();
      g.roundRect(prog * W - 3, 0, 6, H, 3); // shape-ok: 파형 진행 선
      g.fillStyle = "#141038";
      g.fill();
    }
    /* 말하는 동안 — «시작» 막대 자리에 지금 마이크 음량이 오른쪽에서 밀려 들어온다. 재지 못하면(-1) 막대가 그대로 남는다 */
    const voiceBars = new Float32Array(36);
    let voiceTop = 0, voiceAt = 0;
    function drawVoice() {
      const lv = AudioKit.level();
      if (lv < 0) return;
      const now = performance.now();
      if (lv > voiceTop) voiceTop = lv;
      if (now - voiceAt >= 45) { voiceBars.copyWithin(0, 1); voiceBars[35] = voiceTop; voiceTop = 0; voiceAt = now; }
      if (signal.dataset.phase !== "speak") return;   // 대기 중엔 재기만 — 말할 차례에 바로 이어지게
      if (!wave.classList.contains("live")) { wave.classList.add("live"); wave.hidden = false; signal.hidden = true; }
      const g = wave.getContext("2d"), W = wave.width, H = wave.height, bw = W / 36, bar = bw * 0.6;
      g.clearRect(0, 0, W, H);
      g.fillStyle = "#F2323A"; g.strokeStyle = "#141038"; g.lineWidth = 2;
      for (let j = 0; j < 36; j++) {
        const h = Math.max(bar, voiceBars[j] * (H - 4));
        g.beginPath();
        g.roundRect(j * bw + (bw - bar) / 2, (H - h) / 2, bar, h, bar / 2); // shape-ok: 내 목소리 파형 막대
        g.fill(); g.stroke();
      }
    }
    let rows = 1;
    const layout = new ResizeObserver(() => {
      if (!fill.isConnected) { layout.disconnect(); return; }
      rows = Math.max(1, Math.round(fill.offsetHeight / parseFloat(getComputedStyle(fill).lineHeight)));
    });
    layout.observe(fill);
    function tick(t) {
      const prog = Math.max(0, Math.min(1, (t - cue.on) / (cue.off - cue.on)));
      // 두 줄 이상도 윗줄부터 한 줄씩 읽는다.
      const row = Math.min(rows - 1, Math.floor(prog * rows));
      const x = (prog * rows - row) * 100, y = row * 100 / rows, bottom = (row + 1) * 100 / rows;
      fill.style.clipPath = `polygon(0 0,100% 0,100% ${y}%,${x}% ${y}%,${x}% ${bottom}%,0 ${bottom}%)`;
      if (recording) {
        if (t < cue.on) {
          showSignal("ready", ready);
          signal.style.setProperty("--wait", ((cue.on - t) / (cue.on - pre) * 100) + "%");
        } else if (t < cue.off) showSignal("speak", speak);
        else showSignal("finish", finish);
        if (t < cue.off) drawVoice();
      }
      const stamp = P.adlib ? UI.fmt(Math.ceil(Math.max(0, Math.min(5, line.end - t)))) : `${UI.fmt(t)} / ${UI.fmt(clip.dur)}`;
      if (timeTag.textContent !== stamp) timeTag.textContent = stamp;
      if (!recording && !take) drawWave(t);
    }
    if (!take) AudioKit.loadGuide(clip.id, line.id).then((buf) => {
      if (buf) peaks = AudioKit.peaks(buf, 36);
      drawWave(line.start);
    });
    tick(line.start);
    const cueReady = P.adlib ? Promise.resolve() : cueOf(clip, line).then((c) => {
      cue = c;
      if (take) showTiming();
    });

    // 한 줄 더빙은 앞 배우의 질문부터 들려준다. 녹음할 때는 스피커를 끈다.
    const lead = P.quick && clip.lines[clip.lines.length - 2];
    function audition(sounds, finish, ended) {
      if (lead) sounds.unshift({ buffer: P.partners[lead.id].buffer, t: lead.start });
      if (clip.my) sounds.push({ buffer: clip.bed, t: 0 });   // 앞뒤 원래 소리
      Scene.play(clip, lead ? lead.start : Math.max(0, pre), end, {
        img, sounds, onTick: tick, onEnd: () => { finish(); if (ended) ended(); }, onAbort: finish,
      });
    }

    const here0 = UI.token();
    /* 첫 판 — 녹음 단추를 안 누르고 나가는 사람이 고른 386명 중 50명이었다. 원음이 끝나면 마이크를 묻고 3·2·1 뒤 저절로 녹음한다.
       한 번도 녹음 안 한 사람만 · 판마다 한 번 · 그사이 단추를 누르면 누른 것이 이긴다 */
    let counting = null;
    function stopCount() {
      if (!counting) return;
      counting = null;
      UI.root().querySelectorAll(".bz-count-in").forEach((x) => x.remove());
      signal.hidden = true;
      delete signal.dataset.phase;
    }
    async function countIn() {
      if (P.counted || P.adlib || take || state.plays || state.lines || busy || UI.token() !== here0) return;
      const job = counting = {}, alive = () => counting === job && UI.token() === here0;
      try { await AudioKit.ensureMic(); } catch (e) {
        if (!alive()) return;
        stopCount();
        P.counted = true;
        Shop.track("rec_auto", { result: "denied" });
        UI.micHelp(e, wave);
        return;
      }
      const num = document.createElement("b");
      num.className = "bz-count-in";
      for (let n = 3; n && alive(); n--) {
        num.textContent = n;
        img.parentElement.append(num);   // 다시 붙이면 튀어나오는 움직임이 다시 돈다
        showSignal("ready", ready);
        await new Promise((ok) => setTimeout(ok, 800));
        while (alive() && (document.hidden || (window.DGL_PAUSE && DGL_PAUSE.paused()))) await new Promise((ok) => setTimeout(ok, 200));
      }
      if (!alive()) return;
      num.remove();
      P.counted = true;
      Shop.track("rec_auto", { result: "start" });
      booth.record();
    }
    let guiding = false;   // 원음이 도는 중 — 녹음을 누르면 원음을 끊고 바로 녹음한다
    const booth = {
      async guide() {
        if (busy) return;
        stopCount();
        busy = true;
        guiding = true;
        const buf = await AudioKit.loadGuide(clip.id, line.id);
        if (!guiding || UI.token() !== here0) return;   // 기다리는 사이 녹음을 눌렀다·화면이 바뀌었다
        audition(buf ? [{ buffer: buf, t: line.start }] : [], () => {
          busy = guiding = false;
          tick(line.start);
        }, countIn);
      },
      async record() {
        stopCount();
        if (busy && !recording) { Scene.stop(); busy = guiding = false; }
        if (busy) return;
        recording = busy = true;
        try {
          await AudioKit.ensureMic();
        } catch (e) {
          if (UI.token() !== here0) return;
          recording = busy = false;
          UI.micHelp(e, wave);
          return;
        }
        if (UI.token() !== here0) return;
        UI.root().querySelectorAll(".mic-help").forEach((x) => x.remove());
        showSignal("ready", ready);
        recTag.hidden = false;
        document.getElementById("recBtn").classList.add("on");
        document.getElementById("recLabel").textContent = __t('녹음 중');
        UI.root().classList.add("bz-on");   // 녹음 중엔 장면·대사·키만 남긴다
        if (navigator.vibrate) navigator.vibrate(12);
        // 허용 뒤에도 녹음기 생성·시작이 실패할 수 있다. 같은 마이크를 재사용하지 않는다.
        function retryMic() {
          AudioKit.releaseMic();
          P.counted = true;
          Screens.booth(i, k);
          UI.toast(__t('마이크가 아직 안 켜졌어요. 다시 눌러 주세요'), 2600);
        }
        let rec;
        try { rec = activeRec = AudioKit.record(); }
        catch (e) { return retryMic(); }
        /* 마이크 소리가 실제로 흐를 때까지 장면을 세워 둔다(AudioKit.record 머리말) — 안 흐르면 테이크를 버리지 않고 다시 누르게 한다 */
        const started = await rec.started;
        if (UI.token() !== here0) { rec.stop(); return; }
        if (!started) {
          rec.stop();
          return retryMic();
        }
        Scene.play(clip, pre, end, {
          img, onTick: tick,
          onAbort: () => { rec.stop(); busy = false; Screens.booth(i, k); },
          onEnd: async () => {
            rec.stop();
            recTag.hidden = true;
            const blob = await rec.done;
            const buffer = await AudioKit.decodeBlob(blob);
            if (UI.token() !== here0) return;
            if (!buffer) { busy = false; Screens.booth(i, k); UI.toast(__t('컷! 다시 갈까요?')); return; }
            /* 녹음 0초의 장면 시각 — 끝(장면 end 에서 멈춤)에서 길이만큼 거슬러 잰다. 녹음기 시작 지연이 기기마다 달라 시작 쪽 시각은 믿지 않는다 */
            const recAt = end - buffer.duration;
            const tk = { buffer, blob, recAt, span: AudioKit.voiceSpan(buffer) };
            await cueReady;
            tk.score = scoreTake(cue, tk);
            if (UI.token() !== here0) return;
            const first = !P.takes[i][line.id];
            if (!first) P.retries[i]--;   // 취소·마이크 오류는 횟수를 쓰지 않는다
            P.takes[i][line.id] = tk;
            if (P.mode === "room") RoomPlay.send(line.id, tk);
            // 여러 줄을 모두 끝내야 찍히는 take_done과 첫 줄 녹음 성공을 구분한다.
            if (first && !state.lines) funnelTrack("first_record", { mode: P.mode });
            if (first) { state.lines++; Daily.bump("lines"); }
            if (!P.adlib) state.bestTiming = Math.max(state.bestTiming, Math.round(tk.score * 100));
            saveState();
            busy = false;
            if (P.auto && first) return Game.doneTurn(i);
            Screens._previewAuto = !P.adlib;
            Screens.booth(i, k);
          },
        });
      },
      preview() {
        const tk = P.takes[i][line.id];
        if (busy || !tk || !tk.buffer) return;
        busy = true;
        audition([{ buffer: tk.buffer, t: tk.recAt - CONFIG.latency }], () => {
          busy = false;
          tick(line.start);
        });
      },
    };
    /* 가이드 보이스(설정) — 새 대사에 들어오면 원음을 한 번 먼저 들려준다 */
    if (!P.adlib && !take && !Screens._previewAuto && state.settings.guide) {
      /* 켜자마자 온 첫 화면이면 스플래시가 걷힐 틈을 준다. 터치 전엔 소리가 막힌 곳(사파리·웹)은 첫 터치에 들려준다 */
      const first = !state.plays && !state.lines;
      const begin = () => { if (UI.token() === here0 && !busy && !counting) booth.guide(); };
      setTimeout(() => {
        if (first && AudioKit.ac().state !== "running") document.addEventListener("click", (e) => { if (!e.target.closest("[data-act]")) begin(); }, { once: true });
        else begin();
      }, first ? 900 : 350);
    }
    if (Screens._previewAuto) {
      Screens._previewAuto = false;
      const here = UI.token();
      setTimeout(() => { if (UI.token() === here && !busy) booth.preview(); }, 250);
    }
  },
});
