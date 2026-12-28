"use strict";
/* 더빙 파티 — 게임 상수. 클립 데이터는 data/clips.js. */
const CONFIG = {
  preRoll: 1.0,          // 녹음 단추를 누르면 대사 시작 1초 앞에서 장면이 돈다(큐 준비)
  postRoll: 0.5,         // 대사 끝 뒤 0.5초까지 녹음
  retries: 3,            // 다시 녹음 횟수(배우님 한 명 · 클립 한 편)
  scoreTolerance: 0.8,   // 시작·끝 평균 오차가 이 초를 넘으면 0%
  latency: 0.08,         // 녹음 지연 보정(SOT §11 ≤ 80ms)
  minPlayers: 2,
  maxPlayers: 4,
  steps: [__t('배역'), __t('녹음'), __t('대기'), __t('시사'), __t('투표')],
  roomApi: "https://dubparty-api.dumbgamelab.com",   // «친구 폰으로» 방 서버(server/worker.js) · 시험은 ?api=
  scenesApi: (["localhost", "127.0.0.1"].includes(location.hostname) && new URLSearchParams(location.search).get("scenesApi")) || "https://dubparty-api.dumbgamelab.com/scenes",   // 손님 장면 공개 목록(scenes-server/) — 서버가 꺼져 있으면 화면에 안 보인다
  /* 설치로 오는 길 — 결과 영상·방 초대 공유 글에 붙는 짧은 링크(social/promo/golinks SHARE_ACC · 아이폰 → App Store · 안드 → Play · utm_campaign=share).
   * 자리(방·이어 더빙·장면)와 초대 코드는 js/share.js Links.url 이 싣는다 · shareLinkText = 영상 끝 카드에 굽는 짧은 주소(영상만 다시 올려도 길이 남는다) */
  shareUrl: "https://dumbgamelab.com/go/share/dubparty/",
  shareLinkText: "dumbgamelab.com/go/dub",
  /* 공유 글 끝 해시태그 — 사전 값 = 그 언어 틱톡에서 더빙 영상에 실제로 붙는 말(낱말 번역이 아니다) */
  shareTags: __t('#더빙 #성대모사'),
  /* 영상에 굽는 이름 = 그 언어 Play 스토어 이름 그대로(docs/store/play-listing.json) — 화면 이름으로는 스토어에서 안 찾아지는 언어가 있다 */
  storeName: {
    en: "Dubbing Party: Voice Acting", ja: "アフレコパーティ: 友達と声優ゲーム",
    "pt-BR": "Jogo de Dublagem com Amigos", tr: "Dublaj Oyunu: Dubbing Party", es: "Juego de Doblaje con Amigos",
  }[LANG] || `${__t('더빙 파티')}: ${__t('친구랑 성우 더빙 게임')}`,
};
/* 플레이어 얼굴 토큰 — assets/img/av-<id>.webp */
const AVATARS = [
  { id: "rabbit", name: __t('토끼') },
  { id: "dog", name: __t('댕댕이') },
  { id: "hamster", name: __t('햄찌') },
  { id: "bear", name: __t('곰돌이') },
  { id: "fox", name: __t('여우') },
  { id: "frog", name: __t('개굴이') },
];

// 밸런타인에는 기존 무대 무늬를 살리고 조명 색만 바꾼다.
(() => {
  function refresh() {
    const now = new Date();
    const active = now.getFullYear() === 2027 && now.getMonth() === 1 && now.getDate() >= 7 && now.getDate() <= 15;
    document.documentElement.classList.toggle('valentine', active);
  }
  refresh();
  window.setInterval(refresh, 60000);
  document.addEventListener('visibilitychange', refresh);
})();
