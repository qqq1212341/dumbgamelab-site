"use strict";
/* 더빙 파티 — 퍼지는 고리: 보낸 링크에 자리(방·이어 더빙·장면)와 초대 코드를 싣고, 받은 사람을 붙여 넣기 없이 그 자리로 데려간다.
 *   링크 = /go/share/dubparty/?ref=<초대 코드>&room=ABCD | relay=200[#say=<첫 대사>] | clip=<장면> | dare=<목소리 대결> — 자리가 있으면 웹 판, 없으면 스토어(social/promo/golinks SHARE_ACC).
 *   들어오는 길 셋 — ① 웹 판 주소 ② 앱 링크(@capacitor/app) ③ 설치 뒤 첫 실행의 Play 리퍼러(utm_content=코드 · utm_term=room.ABCD).
 *   ②의 인텐트 필터·Associated Domains = core/tools/store/inject-app-links.js · ③의 플러그인 = inject-install-referrer.js(app sync 가 심는다). 없는 옛 껍데기에선 조용히 건너뛴다.
 * 보상은 여기서 안 준다 — 코드만 넣고, 성사는 서버가 센다(invite.js). */
const Links = (() => {
  const STORE = {
    play: "https://play.google.com/store/apps/details?id=" + SHOP.bundle,
    ios: "https://apps.apple.com/app/id6845386659?pt=128957953",
  };
  const KINDS = { room: /^[A-Z]{4}$/, relay: /^[0-9][0-5][0-3]$/, clip: /^[a-z][a-z0-9_-]{1,23}$/, dare: /^[A-HJ-NP-Z2-9]{10}$/ };
  const cap = () => { const c = window.Capacitor; return c && c.isNativePlatform && c.isNativePlatform() ? c : null; };
  let from = null;   // 나를 데려온 링크 — 웹 손님이 설치할 때 그대로 넘긴다
  let last = { url: "", at: 0 };
  const LAUNCH = "dubparty_launch_url";

  const ref = () => { try { return (window.DGLInvite && window.DGLInvite.myCode()) || ""; } catch (e) { return ""; } };
  /** 보낼 링크 — at = { room } | { relay, say } | { clip } | { dare } | {} */
  function url(at = {}) {
    const q = new URLSearchParams();
    if (ref()) q.set("ref", ref());
    for (const k in KINDS) if (at[k] && KINDS[k].test(at[k])) { q.set(k, at[k]); break; }
    const s = q.toString();
    return CONFIG.shareUrl + (s ? "?" + s : "") + (at.relay && at.say ? "#say=" + encodeURIComponent(at.say) : "");
  }
  function read(search, hash = "") {
    const q = new URLSearchParams(search), out = {};
    const code = (q.get("ref") || "").toUpperCase();
    if (/^[2-9A-HJKMNP-Z]{6}$/.test(code)) out.ref = code;
    for (const k in KINDS) {
      let v = q.get(k) || "";
      if (k === "room") v = v.toUpperCase().replace(/[^A-Z]/g, "");
      if (KINDS[k].test(v)) { out.kind = k; out.at = v; break; }
    }
    if (out.kind === "relay") out.say = new URLSearchParams(String(hash).replace(/^#/, "")).get("say") || "";
    return out;
  }
  /** Play 리퍼러 — utm_source=share&utm_content=<코드>&utm_term=<자리>.<값> */
  function readReferrer(text) {
    const q = new URLSearchParams(text);
    if (q.get("utm_source") !== "share") return {};
    const [kind, at] = String(q.get("utm_term") || "").split(".");
    return read(new URLSearchParams({ ref: q.get("utm_content") || "", [kind || "x"]: at || "" }).toString());
  }

  /** 그 자리로 — 갔으면 true */
  function go(t, via) {
    if (!t) return false;
    if (t.ref) { from = t; if (cap()) Invite.accept(t.ref); }
    if (!t.kind) return false;
    from = t;
    funnelTrack("share_open", { kind: t.kind, via, ref: t.ref ? 1 : 0 });
    if (t.kind === "room") {
      RoomPlay.linkCode = t.at;
      funnelTrack("room_link_open", { via });
      Screens.roomMenu(t.at);
      RoomPlay.join(t.at);
      return true;
    }
    if (t.kind === "relay") return Relay.receive(t.at, t.say, Game.home);
    if (t.kind === "dare") { Dare.open(t.at); return true; }
    const clip = CLIPS.find((c) => c.id === t.at);
    if (!clip) return false;
    gift(clip);
    Game.home();
    Game.quick(clip, true);
    return true;
  }
  /** 받은 장면은 잠긴 팩이어도 그 한 편이 열린다 */
  function gift(clip) { if (!Shop.clipOpen(clip)) { state.gift = clip.id; saveState(); } }

  /** 켤 때 한 번 — 링크로 온 사람이면 그 자리로 보내고 true. 첫 화면이 정해지기 전에 묻는다(처음 온 사람은 홈 없이 녹음실로 간다 · hub.js start) */
  async function arrive() {
    const c = cap(), P1 = c && c.Plugins;
    if (!c) return go(read(location.search, location.hash), "web");
    const ask = (job, ms) => Promise.race([Promise.resolve().then(job).catch(() => null), new Promise((ok) => setTimeout(ok, ms, null))]);   // 껍데기가 답이 없어도 첫 화면은 뜬다
    const l = P1 && P1.App && P1.App.getLaunchUrl ? await ask(() => P1.App.getLaunchUrl(), 500) : null;
    /* 화면만 다시 읽어도(reload) 껍데기는 켤 때 주소를 또 준다 — 같은 실행에선 한 번만 */
    const linked = !!(l && l.url && sessionStorage.getItem(LAUNCH) !== l.url && open(l.url, "app"));
    if (linked) sessionStorage.setItem(LAUNCH, l.url);
    if (!P1 || !P1.InstallReferrer || state.refRead) return linked;
    const r = await ask(() => P1.InstallReferrer.getReferrer(), 1500);
    if (!r) return linked;   // 다음에 켤 때 다시
    state.refRead = 1; saveState();
    const t = readReferrer(r.referrer || "");
    if (!linked) return go(t, "install");
    if (t.ref) Invite.accept(t.ref);   // 링크로 켠 첫 실행 — 초대 코드만 챙긴다(다음에 켤 때 옛 자리로 안 끌려간다)
    return true;
  }
  /** 우리 링크면 그 자리로 — 방 안·녹음 중이면 끊지 않는다 */
  function open(u, via) {
    let x; try { x = new URL(u); } catch (e) { return false; }
    if (!/^https?:$/.test(x.protocol) || x.hostname !== "dumbgamelab.com" || !/\/(go\/share|play)\/dubparty\//.test(x.pathname + "/")) return false;
    if (Net.code || document.querySelector(".bz-on, .bz-count-in")) return false;
    if (u === last.url && Date.now() - last.at < 3000) return true;   // iOS 는 켤 때 주소와 appUrlOpen 이 둘 다 온다
    last = { url: u, at: Date.now() };
    return go(read(x.search, x.hash), via);
  }
  /** 앱이 떠 있는 동안 눌린 링크 */
  function listen() {
    const c = cap(), A = c && c.Plugins && c.Plugins.App;
    if (A) try { A.addListener("appUrlOpen", (e) => open(e && e.url, "app")); } catch (e) { /* 옛 껍데기 */ }
  }

  /* ── 웹 손님 → 설치 ── */
  function store() {
    const w = window.__DGL_WEB;
    if (cap() || (w && (w.portal || (w.target && w.target !== "site")))) return "";   // 포털은 바깥 링크를 막는다
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
    return /Android/.test(ua) ? "play" : "";
  }
  function installUrl(s) {
    const t = from || {}, code = t.ref || "";
    if (s === "ios") return STORE.ios + "&ct=" + ("share" + (code ? "_" + code : "")) + "&mt=8";
    return STORE.play + "&referrer=" + encodeURIComponent("utm_source=share&utm_medium=web&utm_campaign=share" + (code ? "&utm_content=" + code : "") + (t.kind ? "&utm_term=" + t.kind + "." + t.at : ""));
  }
  /** 스토어 단추 한 줄 — 웹 판에서만(앱·포털·컴퓨터면 null) */
  function installCard(place) {
    const s = store();
    if (!s) return null;
    const a = document.createElement("a");
    a.className = "tomorrow get-app";
    a.href = installUrl(s);
    a.target = "_blank"; a.rel = "noopener";
    a.innerHTML = `<span class="tomorrow-art"><img src="assets/icon-192.png" alt=""></span>`
      + `<span class="tomorrow-txt"><small>${UI.esc(CONFIG.storeName.split(":")[0])}</small><b>${UI.esc(__t('앱에서 이어하기'))}</b></span>`
      + `<span class="get-app-store">${s === "ios" ? "App Store" : "Google Play"}</span>`;
    a.addEventListener("click", () => funnelTrack("web_install_tap", { store: s, place, ref: from && from.ref ? 1 : 0 }));
    return a;
  }
  /** 결과 화면 — 웹이면 «내일의 장면» 자리에 스토어 단추를 세운다 */
  function installSlot(root, place) {
    const foot = root && root.querySelector(".foot"), card = foot && installCard(place);
    if (card) foot.before(card);
    return !!card;
  }

  /** 글·링크만 보내기 → "shared" | "copied" | "cancelled" | "fail" */
  async function text(body) {
    const c = cap(), plug = c && c.Plugins && c.Plugins.Share;
    try {
      if (plug) { await plug.share({ title: __t('더빙 파티'), text: body }); return "shared"; }
      if (navigator.share) { await navigator.share({ title: __t('더빙 파티'), text: body }); return "shared"; }
    } catch (e) { if (/cancel|abort/i.test(`${e && e.name} ${e && e.message}`)) return "cancelled"; }
    try { await navigator.clipboard.writeText(body); return "copied"; } catch (e) { return "fail"; }
  }
  return { url, read, readReferrer, arrive, listen, installUrl, installCard, installSlot, store, text };
})();
