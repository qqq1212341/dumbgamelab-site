/* 더빙 파티 — 클립 팩. 기본 팩은 누구나 · 나머지는 잠김(SOT §7).
 * 잠긴 팩마다 체험 1편(trial — 없으면 첫 편)은 늘 무료 · 목록에선 팩 표지 한 장으로 접는다.
 * 여는 길 = 보상형 광고 «오늘 하루»(state.packDay) · 젬으로 영구(gems) · 프리미엄(전 팩).
 * 방(«친구 폰으로»)은 방장이 클립을 고른다 — 방장이 연 팩이면 친구 폰은 잠김을 묻지 않고 같이 쓴다. */
window.PACKS_DATA = [
  { id: "basic", name: "일상 대참사 팩", clips: ["speaker", "navi", "cake", "delivery", "gym", "barber", "game"], free: true },
  { id: "office", name: "회사 생활 팩", clips: ["interview", "toast", "coffee", "leave", "meeting"], gems: 200, cover: "i1", trial: "toast" },
  { id: "drama", name: "막장 드라마 팩", clips: ["envelope", "birth", "rain", "amnesia", "wedding"], gems: 200, cover: "m1", trial: "birth" },
  { id: "school", name: "학교 대소동 팩", clips: ["homework", "exam", "transfer", "lunch", "mic"], gems: 200, cover: "n1", trial: "homework" },
  { id: "neighbors", name: "옆집 대소동 팩", clips: ["parcel", "lift", "noise", "parking", "council"], gems: 200, trial: "parcel" },
];
