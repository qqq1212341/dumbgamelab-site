"use strict";
/* 더빙 파티 — 상점·광고 상수(SOT §7 · core/docs/shop-canon.md A 캐주얼 정본).
 * 가격은 여기 적지 않는다 — 단추의 가격 글자는 스토어가 돌려준 현지 가격만 찍는다(core/premium-tiers.json 은 상품 표 docs/store/iap*.json 의 근거).
 * 상품 id 는 docs/store/iap.json(프리미엄)·iap-packs.json(스타터·앵커·젬 사다리)과 같아야 한다. */
const SHOP = {
  bundle: "com.dumbgamelab.dubparty",
  /* 인앱 결제 스위치(core/tools/store/iap-matrix.mjs 가 읽는다) — 끄면 그 OS 에선 상품 칸이 안 선다 */
  IAP_ANDROID_LIVE: true,
  IAP_IOS_LIVE: true,
  premium: "com.dumbgamelab.dubparty.premium",             // 광고 제거 + 전 팩(light ₩3,900)
  starter: "com.dumbgamelab.dubparty.starter",             // 1회 ₩2,200 — 젬 500 + 다시 녹음 기본 +1
  anchor: "com.dumbgamelab.dubparty.allstar",              // 1회 ₩7,700 — 광고 제거 + 전 팩 + 젬 1,000
  gems: [                                                   // 젬 사다리(소모) — 묶음마다 첫 구매 2배 한 번
    { id: "com.dumbgamelab.dubparty.gems_s", n: 100 },
    { id: "com.dumbgamelab.dubparty.gems_m", n: 330 },
    { id: "com.dumbgamelab.dubparty.gems_l", n: 800 },
    { id: "com.dumbgamelab.dubparty.gems_xl", n: 1300 },
    { id: "com.dumbgamelab.dubparty.gems_xxl", n: 3800 },
  ],
  starterGems: 500,
  anchorGems: 1000,
  /* 젬 쓰는 곳(확정 구매만) */
  cost: { retry3: 10, clean: 15 },
  /* 젬 버는 곳 — 처음 켬 · 첫 시사 · 보상형(하루 상한) · 친구 초대(성사 1명 기준 · 내 쪽은 사다리 배수 — invite.js) */
  earn: { first: 200, firstShow: 50, ad: 20, adPerDay: 5, invite: 50 },
  /* AdMob 광고 단위(퍼블리셔 dgl · 2026-12-10 admob-create) — 앱 ID 는 app/admob.config.json */
  admob: {
    android: { rewarded: "ca-app-pub-6403397417096706/8910744236", interstitial: "ca-app-pub-6403397417096706/5443427463" },
    ios: { rewarded: "ca-app-pub-6403397417096706/1032254214", interstitial: "ca-app-pub-6403397417096706/2252615353" },
  },
  interstitialEvery: 1,   // 판 끝(커튼콜·이어 더빙 결과)을 떠날 때 매 판(첫 판 제외) — 2판에 1번은 노출이 DAU 당 0.35회였다(12-19~25)
  version: "1.0.2",
  privacy: "https://dumbgamelab.com/privacy/",
  terms: "https://dumbgamelab.com/terms/",
};
