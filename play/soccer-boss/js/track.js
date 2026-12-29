// 행동 기록 한 줄. 친구 이름은 절대 싣지 않는다(명수만)
export function track(n, p) { try { if (window.DGL && window.DGL.track) window.DGL.track(n, p || {}); } catch (e) { /* 기록 실패가 게임을 막지 않는다 */ } }
