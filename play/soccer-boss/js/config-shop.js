// 상점·광고 상수(core/docs/shop-canon.md A 캐주얼 정본). 가격은 적지 않는다 — 단추에는 스토어가 준 현지 가격만 찍는다.
// 상품 id 는 docs/store/iap.json·iap-packs.json 과 같아야 한다. 메달 = 유료 화폐(코드 이름 gem).
export const SHOP = {
  IAP_ANDROID_LIVE: true, IAP_IOS_LIVE: true,
  premium: 'com.dumbgamelab.soccerboss.premium', starter: 'com.dumbgamelab.soccerboss.starter', anchor: 'com.dumbgamelab.soccerboss.allstar',
  gems: [{ id: 'com.dumbgamelab.soccerboss.gems_s', n: 100 }, { id: 'com.dumbgamelab.soccerboss.gems_m', n: 330 }, { id: 'com.dumbgamelab.soccerboss.gems_l', n: 800 }, { id: 'com.dumbgamelab.soccerboss.gems_xl', n: 1300 }, { id: 'com.dumbgamelab.soccerboss.gems_xxl', n: 3800 }],
  starterGems: 500, anchorGems: 1000,
  cost: { reroll: 20, rest: 40, heal: 60, fund: 150 },
  earn: { first: 150, win: 50, season: 100, unbeaten: 100, ad: 20, adPerDay: 5, invite: 50 },
  // AdMob 광고 단위(퍼블리셔 dgl · 2026-12-30). 앱 ID 는 app/admob.config.json
  admob: { android: { rewarded: 'ca-app-pub-6403397417096706/5509525001', interstitial: 'ca-app-pub-6403397417096706/6631034986' }, ios: { rewarded: 'ca-app-pub-6403397417096706/6439463299', interstitial: 'ca-app-pub-6403397417096706/7019570305' } },
  every: 3,                                                         // 경기·도전을 끝내고 떠날 때 세 번에 한 번(첫 번은 뺀다)
  privacy: 'https://dumbgamelab.com/privacy/', terms: 'https://dumbgamelab.com/terms/', version: '1.0.0'
};
