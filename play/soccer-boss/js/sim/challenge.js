// 도전 모드 판정 — 시즌이 끝날 때 한 번 본다. S.ch = {k 종류, n 이름, t 목표 글, end 끝나는 해, st 0 진행 · 1 성공 · -1 실패}
import { mail } from './money.js';
import { comp } from './comps.js';
const won = (S, res, id) => res.champ[id] === S.me.club;
export function judgeChallenge(S, res) {
  const h = S.ch, me = S.me.club; if (!h || h.st) return; const c = S.C[me], L = c && S.L.find(l => l.id === c.lg), top1 = L && L.tier === 1, champ = L && won(S, res, L.id), K = L && comp(S, L.id), t = K && K.tb && K.tb[me];
  const ok = !!c && ({ long: () => top1 && champ, young: () => top1 && champ, save: () => !res.down.includes(me), broke: () => c.bal > 0, up: () => res.up.includes(me) || top1, cont: () => won(S, res, 'EU') || won(S, res, 'AS'), undef: () => champ && t && t[3] === 0 }[h.k])();
  if (ok) { h.st = 1; S.me.tro.push([S.sn, '도전 성공: ' + h.n]); mail(S, 'board', '도전 성공', h.t + '. 목표를 이뤘다. 이대로 커리어를 이어 갈 수 있다.', { from: '회장' }); }
  else if (!c || S.sn + 1 >= h.end) { h.st = -1; mail(S, 'board', '도전 실패', h.t + '. 기한 안에 목표를 이루지 못했다. 커리어는 그대로 이어진다.', { from: '회장' }); }
}
// 유망주 군단: 스물세 살이 넘은 선수는 데려올 수 없다
export const banned = (S, age) => S.ch && S.ch.k === 'young' && !S.ch.st && age > 23 ? '이번 도전에서는 스물세 살 이하 선수만 영입할 수 있다.' : '';
