"use strict";
/* 더빙 파티 — 복귀 알림(로컬 · 서버 없음). 앱이 내려갈 때 예약하고 올라오면 지운다(정본 = Brainrotheist src/notify.js).
 * 허락은 출석을 받은 직후·내일 장면 예고를 끝까지 본 직후·둘째 결과 중 먼저 온 때 한 번(득 본 직후 · check-notify-ask) — 첫 결과에서 물으면 46%(99/215)가 거절했다. 글 = 내 기록(마지막에 더빙한 클립·배역 · 더빙 편 수)
 * 과 그날의 «오늘의 대사»(check-push-personal). 웹·포털·플러그인 없는 옛 껍데기(OTA 로 웹 번들만 바뀐 앱)에선 아무 일도 안 한다.
 * 글엔 «들어오세요·지금» 같은 조작 지시를 안 쓴다 · 하루 한 건 · 낮 시간(12:30·19:00)만 — 밤에 울리지 않는다. */
const NOTIFY_PLAN = (() => {
  const H = 3600e3;
  const ID = { dub: 5101, line: 5102, count: 5103 };
  /* 앱을 내린 날 기준 — +1일 저녁 = 마지막 더빙 · +2일 점심 = 그날의 대사 · +4일 저녁 = 더빙 편 수 */
  const SLOTS = [
    { kind: "dub", id: ID.dub, day: 1, h: 19, m: 0 },
    { kind: "line", id: ID.line, day: 2, h: 12, m: 30 },
    { kind: "count", id: ID.count, day: 4, h: 19, m: 0 },
  ];
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  /** @push-personal 글 고르기 — f = { plays, last: {clip, role, kept} | null } · lineOf(ymd) → {line, role} | null · 말 = __t(i18n.js · 사전 도구가 이 줄의 글을 찾는다)
   *  내 기록이 든 글이면 me:true(계측 notify_scheduled kinds 에 _me 로 남는다) */
  function body(kind, f, at, lineOf) {
    if (kind === "dub") {
      if (f.guest) return { body: __t("오늘 무료 개봉: «{clip}». 마지막 대사는 배우님 몫이에요", { clip: __t(f.guest) }), me: false, as: "guest" };   // 어제 약속한 장면(guest.js)
      if (!f.last || !f.last.clip) return null;
      const clip = __t(f.last.clip), role = f.last.role ? __t(f.last.role) : "";
      if (f.last.kept) return { body: role ? __t("내가 더빙한 «{clip}» {role}, 다시 들어 볼래요?", { clip, role }) : __t("내가 더빙한 «{clip}», 다시 들어 볼래요?", { clip }), me: true };
      return { body: role ? __t("지난번 더빙은 «{clip}» {role}. 이번엔 누구 목소리 할래요?", { clip, role }) : __t("지난번 더빙은 «{clip}». 이번엔 누구 목소리 할래요?", { clip }), me: true };
    }
    if (kind === "line") {
      const p = lineOf(ymd(new Date(at)));
      if (!p) return null;
      return { body: __t("오늘의 대사: {role} «{line}»", { role: __t(p.role), line: __t(p.line) }), me: false };
    }
    if (kind === "count") {
      if (!(f.plays >= 1)) return null;
      return { body: __t("지금까지 더빙 {n}편. 오늘의 대사가 새로 나왔어요", { n: f.plays }), me: true };
    }
    return null;
  }

  /** 지금 내리면 걸 알림들 — 순수(시계·사실은 인자 · 말은 __t) */
  function plan(f, now, lineOf) {
    if (!f || !(f.plays >= 1)) return [];
    const title = __t("더빙 파티"), out = [];
    for (const s of SLOTS) {
      const d = new Date(now); d.setDate(d.getDate() + s.day); d.setHours(s.h, s.m, 0, 0);
      const at = d.getTime();
      if (at - now < 6 * H) continue;
      const b = body(s.kind, f, at, lineOf);
      if (b) out.push({ id: s.id, kind: s.kind, at, title, ...b });
    }
    return out;
  }
  const label = (n) => n.as || (n.me ? `${n.kind}_me` : n.kind);
  /** 허락을 물을까 — 앱이고 · 아직 안 물었고 · 허락 전이고 · 출석을 받았거나(attend) 내일 장면 예고를 봤거나(guest_trailer) 시사를 두 번 끝냈다 */
  const shouldAsk = ({ app, asked, granted, plays, why }) => !!app && !asked && !granted && plays >= (why === "attend" || why === "guest_trailer" ? 1 : 2);
  return { plan, body, label, shouldAsk, ID, SLOTS };
})();
if (typeof module !== "undefined" && module.exports) module.exports = NOTIFY_PLAN;

const NOTIFY = (() => {
  if (typeof window === "undefined") return null;
  const KEY = "dubparty.notify.v1", CHANNEL = "dubparty";
  const isApp = () => { try { return !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()); } catch (e) { return false; } };
  const LocalNotifications = (() => {
    try {
      if (!isApp() || (Capacitor.isPluginAvailable && !Capacitor.isPluginAvailable("LocalNotifications"))) return null;
      return (Capacitor.Plugins && Capacitor.Plugins.LocalNotifications) || null;
    } catch (e) { return null; }
  })();
  const track = (n, p) => { try { window.DGL && window.DGL.track(n, p || {}); } catch (e) { /* 계측 실패는 조용히 */ } };
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null") || { asked: false }; } catch (e) { return { asked: false }; } };
  const write = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* 못 적어도 돈다 */ } };

  async function granted() {
    if (!LocalNotifications) return false;
    try { return (await LocalNotifications.checkPermissions()).display === "granted"; } catch (e) { return false; }
  }
  async function cancelAll() {
    if (!LocalNotifications) return;
    try { await LocalNotifications.cancel({ notifications: Object.values(NOTIFY_PLAN.ID).map((id) => ({ id })) }); } catch (e) { /* 지울 게 없다 */ }
  }

  /** 시사를 끝낸 판을 기억한다(알림 글의 «내 기록») — 커튼콜이 뜰 때. 다시 보기(P.dub)는 판이 아니다 */
  function remember() {
    try {
      if (!P || !P.clip || P.dub) return;
      const me = P.me != null ? P.me : 0;
      const ids = P.quick ? [P.clip.lines[P.clip.lines.length - 1].role] : Party.rolesOf(me);
      const role = ids.length === 1 && P.clip.roles.length > 1 ? Party.role(ids[0]).name : "";
      write({ ...read(), last: { clip: P.clip.title, role, kept: P.mode !== "room" && !P.daily, at: Date.now() } });
    } catch (e) { /* 기록 못 해도 판은 돈다 */ }
  }

  let askedAt = 0;
  /** OS 허락 창 — 출석 보상(attend)을 받은 직후나 둘째 커튼콜(show_done)에서 한 번. 리뷰 창은 이 창과 1분 떨어진다(recent)
   *  @notify-ask attend|show_done|guest_trailer (core/tools/check-notify-ask.mjs) */
  async function ask(why) {
    try {
      const p = read(), ok = await granted();
      if (!NOTIFY_PLAN.shouldAsk({ app: !!LocalNotifications, asked: p.asked, granted: ok, plays: state.plays, why })) return false;
      askedAt = Date.now();
      write({ ...read(), asked: true });   // 기록을 먼저 — 창이 떴든 안 떴든 다시 묻지 않는다
      let res = "denied";
      try { res = (await LocalNotifications.requestPermissions()).display === "granted" ? "granted" : "denied"; } catch (e) { res = "error"; }
      track("notify_ask", { result: res, why: why || "show_done", plays: state.plays });
      return true;
    } catch (e) { return false; }
  }

  function lineOf(day) {
    try {
      const p = Daily.pickFor(day);
      const role = p && p.clip.roles.find((r) => r.id === p.line.role);
      return p ? { line: p.line.text, role: role ? role.name : "" } : null;
    } catch (e) { return null; }
  }

  async function scheduleNow() {
    if (!LocalNotifications || !(await granted())) return;
    const notes = NOTIFY_PLAN.plan({ plays: state.plays, last: read().last || null, guest: Guest.due() }, Date.now(), lineOf);
    await cancelAll();
    if (!notes.length) return;
    try {
      await LocalNotifications.createChannel({ id: CHANNEL, name: __t("더빙 파티 소식"), importance: 3, visibility: 1 });
      await LocalNotifications.schedule({ notifications: notes.map((n) => ({ id: n.id, title: n.title, body: n.body, channelId: CHANNEL, extra: { kind: NOTIFY_PLAN.label(n) }, schedule: { at: new Date(n.at), allowWhileIdle: true } })) });
      track("notify_scheduled", { n: notes.length, kinds: notes.map(NOTIFY_PLAN.label).join("+") });
      write({ ...read(), due: notes.map((n) => ({ at: n.at, kind: NOTIFY_PLAN.label(n) })) });
    } catch (e) { console.warn("[notify] 예약 실패", e); }
  }

  if (LocalNotifications) {
    try { LocalNotifications.addListener("localNotificationActionPerformed", (a) => track("notify_open", { kind: String((a && a.notification && a.notification.extra && a.notification.extra.kind) || "") })); } catch (e) { /* 옛 플러그인 */ }
    /* 알림 뒤 복귀 — 탭(notify_open)은 거의 안 잡힌다(GA 12-10~17 예약 210명 · 열림 1). 탭이 아니라 «울린 뒤 3시간 안에 돌아왔나»를 센다.
       울린 알림(at ≤ 지금)이 있으면 한 번 쏘고 지운다 — 앱을 켜면 남은 예약은 어차피 지운다 */
    const returned = () => {
      try {
        const p = read(), now = Date.now(), hit = (p.due || []).filter((d) => d.at <= now);
        if (!hit.length) return;
        const last = hit[hit.length - 1];
        if (now - last.at < 3 * 3600e3) track("notify_return", { kind: last.kind, hours: Math.round((now - last.at) / 360e3) / 10 });
        write({ ...p, due: (p.due || []).filter((d) => d.at > now) });
      } catch (e) { /* 계측 실패는 조용히 */ }
    };
    returned();
    void cancelAll();
    document.addEventListener("visibilitychange", () => { if (document.hidden) void scheduleNow(); else { returned(); void cancelAll(); } });
  }
  return { ask, remember, recent: () => Date.now() - askedAt < 60e3, available: !!LocalNotifications };
})();
