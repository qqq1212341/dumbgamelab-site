"use strict";
/* 더빙 파티 — 굽는 화면과 보내기. 굽기·파일 = export.js */

/* 바로 보내기 — 깔린 앱의 단추를 세운다(아이콘·이름은 폰이 준다). 네이티브 = core/native/capacitor-gallery shareTargets·sendVideo.
 * 옛 껍데기·아이폰·웹에는 그 함수가 없다 → 빈 목록 = 예전 길(사진첩 + 공유 창) */
const Direct = (() => {
  const TIKTOK = ["com.zhiliaoapp.musically", "com.ss.android.ugc.trill"], INSTA = "com.instagram.android", YOUTUBE = "com.google.android.youtube", KAKAO = "com.kakao.talk", WHATSAPP = "com.whatsapp";
  const ORDER = LANG === "ko" ? [...TIKTOK, INSTA, KAKAO, YOUTUBE, WHATSAPP] : [...TIKTOK, INSTA, WHATSAPP, YOUTUBE, KAKAO];
  const plugin = () => { const p = window.Capacitor && window.Capacitor.Plugins, g = p && p.DglGallery; return g && typeof g.shareTargets === "function" && typeof g.sendVideo === "function" ? g : null; };

  /** 이 영상을 받을 수 있는 깔린 앱 — 많아야 셋 */
  async function targets(blob) {
    const g = plugin();
    if (!g || !/mp4/.test(blob.type)) return [];   // 틱톡은 mp4 만 받는다
    try {
      const { targets: got = [] } = await g.shareTargets({ packages: ORDER, activities: ["ReelShareHandlerActivity"] });
      return got.filter((x, i) => !TIKTOK.includes(x.pkg) || !got.slice(0, i).some((y) => TIKTOK.includes(y.pkg))).slice(0, 3);
    } catch (e) { return []; }
  }
  async function send(to, uri, text) {
    const g = plugin();
    if (!g) return false;
    try { await g.sendVideo({ uri, text, pkg: to.pkg, activity: to.activity }); return true; }
    catch (e) { Shop.track("result_fail", { how: "direct", why: String((e && (e.code || e.message)) || e).slice(0, 40) }); return false; }   // 못 열면 공유 창으로
  }
  /** 그 앱에 다녀올 때까지 — 안 넘어갔으면 잠깐 뒤 그냥 지난다 */
  const returned = () => new Promise((ok) => {
    let away = document.hidden;
    const end = () => { document.removeEventListener("visibilitychange", see); ok(); };
    const see = () => { if (document.hidden) away = true; else if (away) end(); };
    document.addEventListener("visibilitychange", see);
    setTimeout(() => { if (!away) end(); }, 2500);
  });
  return { targets, send, returned };
})();

/* 보내기 — 결과 화면의 큰 단추. 누르면 바로 굽고(로고판) 공유 창까지 이어진다. 다 보낸 자리에 «다시 보내기»·초대 보상·로고 빼기가 선다.
 * 웹은 굽는 동안 누름이 식어 공유 창이 안 열린다 — 다 구운 뒤 «보내기»를 한 번 더 누르게 세운다. */
Object.assign(Screens, {
  /** kind = 어느 결과 화면에서 왔나(계측) */
  sendKind: (p = P) => (p.relay ? "relay" : p.adlib ? "adlib" : p.clip && p.clip.my ? "my" : p.mode === "room" ? "room" : p.quick ? "quick" : "show"),
  /** 결과 화면이 떴다 — 판마다 한 번 */
  sendShown() { if (!P || P.sendSeen) return; P.sendSeen = true; funnelTrack("result_share", { step: "shown", kind: Screens.sendKind() }); },

  send() {
    const clip = P.adlib ? P.adlib.movie : P.clip, kind = Screens.sendKind();
    funnelTrack("result_share", { step: "tap", kind });
    const prem = Shop.premium();
    Screens.save({ watermark: !prem && !Export.paid(clip), how: prem ? "premium" : Export.paid(clip) ? "paid" : "free" });
  },

  /** auto = 들어오자마자 구울 판 { watermark, how } · 없으면 로고 빼는 값 고르기.
   *  party = 이 화면이 보내는 판 — 방에서는 굽는 사이 P 가 다음 판으로 바뀌어도 방금 본 판을 끝까지 굽고 보낸다 */
  save(auto = null, party = { ...P }) {
    const clip = party.adlib ? party.adlib.movie : party.clip, kind = Screens.sendKind(party);
    const link = party.relay ? { relay: party.relayCode, clip: clip.id } : !clip.my && !party.adlib ? { clip: clip.id } : party.adlib ? { clip: party.adlib.original.id } : {};
    const home = () => {
      if (made && made.file && made.file.kept && !sentOnce) REVIEW.saved();   // 저장만 하고 나간다
      if (party.mode === "room" && P && P.round !== party.round) return RoomPlay.rejoin();   // 그새 방이 다음 판으로 갔다
      return P.relay ? P.relay() : P.adlib ? Adlib.result() : Screens.curtain();
    };
    const btn = (act, text, color, icon, extra = "") => `<button class="btn btn-${color}" data-act="${act}" ${extra}>${UI.icon(icon)}<span>${UI.esc(text)}</span></button>`;
    const canClean = () => !Shop.premium() && !Export.paid(clip, party);
    let busy = false, made = null, sentOnce = false;   // busy = 광고 기다림·굽기 중 · made = 다 구운 { blob, how, watermark, file, apps }
    const pick = () => canClean()
      ? (ADS.ready() ? btn("cleanAd", __t('광고 보고 로고 빼기'), "gold", "ad") : "") + btn("cleanGem", `${SHOP.cost.clean} · ${__t('영상 위 로고 빼기')}`, "blue", "gem", state.gems >= SHOP.cost.clean ? "" : 'aria-disabled="true" data-why="gems"')
      : btn("make", __t('보내기'), "gold", "share");
    UI.show("save", `${UI.plaque(__t('보내기'))}
      <div class="body center">
        <div class="reel" id="saveReel" ${auto ? "" : "hidden"}><img src="${IMG(clip.cuts[0].img)}" alt=""></div>
        ${auto ? "" : UI.marquee(`<img class="scene" src="${IMG(clip.cuts[0].img)}" alt="">
          <div class="scene-cap"><b>${UI.esc(__t(clip.title))}</b><span class="chip">${UI.icon("clock")}0:${String(Math.round(clip.dur)).padStart(2, "0")}</span></div>`, "sm")}
        <div class="save-col" id="saveCol" ${auto ? "hidden" : ""}>${auto ? "" : pick()}</div>
        <div class="save-prog" id="saveProg" ${auto ? "" : "hidden"}><div class="bar"><i id="saveFill" style="width:0%"></i></div><b id="savePct">0%</b></div>
      </div>
      <footer class="foot"><button class="btn btn-ghost" data-act="back" id="saveBack">${party.relay || party.adlib ? __t('뒤로') : __t('커튼콜')}</button></footer>`, {
      back: () => { if (!busy) home(); },
      make: () => go(false, Shop.premium() ? "premium" : "paid"),
      /* 광고는 늦게 뜰 수 있다 — 기다리는 동안 다른 단추는 안 먹고, 그새 화면을 떠났으면 굽지 않는다(2026-12-13 오류 f2d3bbbd) */
      cleanAd: async () => {
        if (busy || !can()) return;
        busy = true;
        const ok = await ADS.rewarded("clean_save");
        busy = false;
        if (ok) { Export.pay(clip, party); go(false, "ad"); }
      },
      cleanGem: () => { if (!busy && can() && Shop.spend(SHOP.cost.clean, "clean_save")) { Export.pay(clip, party); go(false, "gems"); } },
      resend: () => { if (made && !busy) hand(); },
      sendTo: (el) => { if (made && !busy) hand(made.apps[+el.dataset.i]); },
      clean: () => { if (!busy) Screens.save(null, party); },
      invite: () => Invite.open(),
    });
    const screen0 = UI.token(), col = document.getElementById("saveCol"), bar = document.getElementById("saveProg"), reel = document.getElementById("saveReel"), back = document.getElementById("saveBack");
    if (auto) { if (can()) go(auto.watermark, auto.how); else home(); }

    /** 못 만드는 기기면 값을 받기 전에 말한다 */
    function can() { if (Export.supported()) return true; UI.toast(__t('이 기기에선 영상을 못 만들어요')); return false; }
    /** 다 구운 자리 — 큰 단추 하나(보내기) + 초대 보상 한 줄 + 로고 빼기 */
    function ready(sent) {
      const gems = Invite.nextGems();
      const apps = made.apps || [];
      const row = apps.length ? `<div class="app-row">${apps.map((a, i) => `<button class="app-to" data-act="sendTo" data-i="${i}"><img src="${UI.esc(a.icon)}" alt=""><b>${UI.esc(a.label)}</b></button>`).join("")}<button class="app-to" data-act="resend">${UI.icon("share")}<b>${UI.esc(__t('더 보기'))}</b></button></div>` : "";
      col.innerHTML = (row || btn("resend", sent ? __t('다시 보내기') : __t('보내기'), "gold", "share"))
        + (gems ? `<button class="send-line" data-act="invite">${UI.icon("gem")}<span>${UI.esc(__t('친구가 들어와 놀면 젬 +{0}', gems))}</span>${UI.icon("next")}</button>` : "")
        + (made.watermark ? `<button class="send-line" data-act="clean">${UI.icon("ad")}<span>${UI.esc(__t('영상 위 로고 빼기'))}</span>${UI.icon("next")}</button>` : "");
      col.hidden = false; bar.hidden = true;
      back.removeAttribute("aria-disabled");
    }
    async function go(watermark, how) {
      if (busy || UI.token() !== screen0 || !can()) return;
      busy = true;
      const here = UI.token();
      col.hidden = true; bar.hidden = false;
      back.setAttribute("aria-disabled", "true");
      const fill = document.getElementById("saveFill"), pct = document.getElementById("savePct");
      const onProgress = (v) => { if (UI.token() === here) { fill.style.width = `${Math.round(v * 100)}%`; pct.textContent = `${Math.round(v * 100)}%`; } };
      /* 구워지는 그림을 그대로 세운다 — 막대만 보던 십몇 초에 나갔다. 다 구우면 첫 장면으로 멈춘다 */
      const began = performance.now(), since = () => Math.round((performance.now() - began) / 100) / 10;
      let len = 0, cover = null;
      const onCanvas = (cv, sec) => {
        len = Math.round(sec * 10) / 10;
        if (UI.token() !== here) return;
        cover = document.createElement("canvas"); cover.width = cv.width; cover.height = cv.height;
        cover.getContext("2d").drawImage(cv, 0, 0);
        const marquee = document.querySelector('.gm[data-screen="save"] .marquee'); if (marquee) marquee.remove();
        reel.hidden = false; reel.replaceChildren(cv);
      };
      funnelTrack("result_bake", { step: "start", kind, how });
      let blob = null;
      try {
        for (let k = 0; k < 3 && !blob; k++) {
          while (document.hidden) await new Promise((ok) => document.addEventListener("visibilitychange", ok, { once: true }));
          blob = await Export.render({ clip, party, watermark, card: !Shop.premium(), onProgress, onCanvas });
        }
      } catch (e) { Shop.track("result_fail", { how, why: String((e && (e.name || e.message)) || e).slice(0, 40) }); }
      busy = false;
      funnelTrack("result_bake", { step: blob ? "done" : "fail", kind, how, sec: since(), len });
      if (UI.token() === here && cover) reel.replaceChildren(cover);
      if (!blob) {   // 못 구웠다 — 잠긴 화면에 가두지 않고 같은 자리에서 다시(낸 값은 그대로 산다)
        if (UI.token() !== here) return;
        col.innerHTML = btn("retry", __t('다시 시도'), "gold", "retry");
        col.firstElementChild.addEventListener("click", () => go(watermark, how), { once: true });
        col.hidden = false; bar.hidden = true; back.removeAttribute("aria-disabled");
        UI.toast(__t('영상을 못 만들었어요. 다시 눌러 주세요'), 2600);
        return;
      }
      made = { blob, how, watermark };
      Shop.track("result_save", { how, watermark: watermark ? 1 : 0, bytes: blob.size });
      window.__dpExport = { size: blob.size, type: blob.type, watermark, blob };   // 자율 QA 가 읽는다
      if (UI.token() !== here) return;
      if (Export.needsTap(blob)) return ready(false);
      made.apps = await Direct.targets(blob);
      if (UI.token() !== here) return;
      if (!made.apps.length) return hand();
      busy = true;
      try { made.file = await Export.keep(blob, clip); } catch (e) { made.apps = []; }
      busy = false;
      if (!made.file) return UI.token() === here && hand();
      done(made.file.kept ? "saved" : "ready");
      if (UI.token() === here) ready(false);
    }
    function done(r) {
      funnelTrack("result_share", { step: "done", kind, result: r, how: made.how });
      if (party.adlib && !party.relay) funnelTrack("adlib_share", { result: r, mode: party.mode });
      if (clip.my) funnelTrack("myclip_save", { result: r });
    }
    async function hand(to = null) {
      const here = UI.token();
      busy = true;
      const r = await Export.deliver(made.blob, clip, link, { file: made.file, to });
      busy = false;
      sentOnce = sentOnce || r === "shared";
      done(r);
      if (UI.token() !== here) return;
      UI.toast(r === "shared" ? __t('공유했어요') : r === "saved" ? __t('저장했어요') : __t('저장을 멈췄어요'));
      ready(r !== "cancelled");
    }
  },
});
