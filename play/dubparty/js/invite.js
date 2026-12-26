"use strict";
/* 더빙 파티 — 친구 초대(i.dumbgamelab.com · SOT = core/tools/invite/README.md).
 * 창·공유·서버 말하기·내 코드는 굽는 도구가 앱 번들에 심는 키트(window.DGLInvite)가 한다 — 여기선 입구·보상·문턱만 안다.
 * 입구 = «친구 폰으로» 방 입구 화면의 «친구 초대» 한 줄(키트가 있는 빌드에서만 선다 · 개발 서버·웹 시제품엔 없다).
 * 보상 = 젬(SHOP.earn.invite) — 친구 쪽 환영 1배 · 내 쪽은 새로 성사된 친구 1명마다 사다리 배수(1·3·5·10번째).
 * 문턱(«진짜 플레이») = 친구 폰으로 함께한 방 한 판을 시사까지 끝낸 순간(Game.afterPremiere) — 안 불러도 키트가 누적 10분에 한다. */
const Invite = (() => {
  const kit = () => window.DGLInvite || null;
  /** 보상 이벤트 → 젬 — welcome(친구 쪽) · friend(내 쪽 · mult) · goal(크리에이터 공동 목표 단계) */
  function amount(ev) {
    const base = SHOP.earn.invite;
    if (!ev) return 0;
    if (ev.kind === "friend") return base * Math.max(1, ev.mult || 1);
    return base;
  }
  function init() {
    if (!kit()) return;
    window.DGLInvite.setRewardHandler((ev) => {
      const n = amount(ev);
      if (!n) return;
      Shop.earn(n, "invite_" + (ev.kind || "welcome"));
      UI.toast(ev.kind === "friend" ? __t('친구가 함께했어요 · 젬 +{0}', n) : __t('초대 보상 · 젬 +{0}', n));
    });
  }
  /** 방 입구 화면 맨 아래 «친구 초대» — 키트가 없으면 아무것도 안 그린다 */
  function entry(host) {
    if (!kit() || !host) return;
    const b = document.createElement("button");
    b.className = "btn btn-ghost btn-sm invite-entry";
    b.innerHTML = UI.icon("gem") + "<span>" + UI.esc(__t('친구 초대')) + "</span>";
    b.addEventListener("click", () => { Sound.sfx("tap"); if (window.DGLInvite) window.DGLInvite.open(); });
    host.append(b);
  }
  /** 방 한 판을 시사까지 끝냈다 = 진짜 플레이(친구 코드를 넣은 사람이면 이때 성사 · 서버가 «이르다»면 키트 시계가 다시 한다) */
  function qualify() { const k = kit(); if (k) try { k.qualify(); } catch (e) { /* 다음 판에 */ } }
  /** 링크로 받은 코드를 넣는다(앱 첫 실행) — 보상은 서버가 센 성사 뒤에만 · 이미 넣었거나 7일이 지났으면 키트가 거른다 */
  function accept(code) { const k = kit(); try { if (k && k.redeem && k.canRedeem()) k.redeem(code).catch(() => {}); } catch (e) { /* 손으로 넣을 수 있다 */ } }
  /** 다음 친구가 성사되면 받을 젬(사다리 배수까지) — 키트가 없으면 0 */
  function nextGems() { const k = kit(); return k && k.nextMult ? amount({ kind: "friend", mult: k.nextMult() }) : 0; }
  const open = () => { if (kit()) kit().open(); };
  return { init, entry, qualify, amount, accept, nextGems, open };
})();
