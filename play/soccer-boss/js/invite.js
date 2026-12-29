// 친구 초대(core/tools/invite/README.md). 창·공유·코드는 앱 번들에 심는 키트(window.DGLInvite)가 한다. 여기는 보상과 문턱만 안다.
import { SHOP } from './config-shop.js';
import { earn } from './shop.js';
import { toast } from './ui/core.js';
const kit = () => window.DGLInvite || null;
export const canInvite = () => !!kit();
export const openInvite = () => { if (kit()) window.DGLInvite.open(); };
export function initInvite() { if (!kit()) return; window.DGLInvite.setRewardHandler(ev => { if (!ev) return; const n = SHOP.earn.invite * (ev.kind === 'friend' ? Math.max(1, ev.mult || 1) : 1); earn(n, 'invite_' + (ev.kind || 'welcome')); toast((ev.kind === 'friend' ? '친구가 함께하기 시작했습니다. 메달 ' : '초대 보상으로 메달 ') + n + '개를 받았습니다.'); }); }
// 진짜로 해 본 순간 = 38경기를 끝냈거나 첫 경기를 마쳤다
export function qualify() { const k = kit(); if (k) try { k.qualify(); } catch (e) { /* 다음에 */ } }
