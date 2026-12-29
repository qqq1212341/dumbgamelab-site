// 판이 끝난 순간에 붙는 것들: 초대 문턱·메달·전면 광고·리뷰 요청. 화면 파일은 여기만 부른다
import { SHOP } from './config-shop.js';
import { W } from './shop.js';
import { between } from './ads.js';
import { askReview } from './review.js';
import { qualify } from './invite.js';
import { askNotify, noteDraft } from './notify.js';
import { reward } from './ui/shop.js';
export async function matchDone(win) { qualify(); if (win) reward('win', SHOP.earn.win, '첫 승리.'); const shown = await between('match'); if (win) setTimeout(() => askNotify('win'), 1500); if (!shown && win && W.plays >= 3) askReview('win'); }
export function draftDone(z) { qualify(); noteDraft(z); if (!z.l && z.rk === 1) { reward('unbeaten', SHOP.earn.unbeaten, '첫 무패 우승.'); askReview('unbeaten'); } }
export const draftLeft = async () => { await between('draft'); askNotify('draft_done'); };
export function seasonDone(S) { reward('season:' + (S.seed || S.me.n) + ':' + S.sn, SHOP.earn.season, '한 시즌을 마쳤습니다.'); }
