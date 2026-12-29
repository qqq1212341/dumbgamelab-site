// 지난 경기 묶음: 내가 직접 지휘하지 않은 경기의 결과와 순위, 다음에 멈춘 까닭
import { dlg, btn, crest, esc, draw } from './core.js';
import { my } from '../sim/world.js';
import { rankOf, comp } from '../sim/comps.js';
import { compName, nextFx } from '../sim/day.js';
import { last } from '../sim/player.js';
import { dstr } from '../sim/money.js';
export function digest(S, done, big, mail) {
  const me = S.me.club, M = my(S); if (!M) return; const K = comp(S, M.lg), rk = K && K.tb[me] && K.tb[me][0] ? rankOf(S, me) : 0, n = nextFx(S), W = { W: 0, D: 0, L: 0 };
  const rows = done.map(f => { const s = f.h === me ? 0 : 1, a = f.g[s], b = f.g[1 - s], p = f.p ? f.p[s] - f.p[1 - s] : 0, w = a > b || a === b && p > 0 ? 'W' : a === b && !p ? 'D' : 'L', op = S.C[s ? f.h : f.a], g = {}; W[w]++; for (const x of f.sc || []) if (x[3] === s && S.P[x[0]]) { const k = last(S.P[x[0]]); g[k] = (g[k] || 0) + 1; }
    return '<button class="rw" data-a="fx:' + f.i + '"><span class="wdl"><i class="' + w + '">' + { W: '승', D: '무', L: '패' }[w] + '</i></span>' + crest(op) + '<span class="nm"><b>' + esc(op.n) + '</b><small>' + (s ? '원정' : '홈') + ' · ' + esc(compName(S, f.c)) + '</small></span><span class="nm mu dgs">' + Object.keys(g).map(k => esc(k) + (g[k] > 1 ? ' ' + g[k] + '골' : '')).join(', ') + '</span><b class="dgn">' + a + ' - ' + b + '</b></button>'; }).join('');
  const op = big && S.C[big.f.h === me ? big.f.a : big.f.h];
  const head = done.length ? '<div class="dgh"><b>' + W.W + '승 ' + W.D + '무 ' + W.L + '패</b>' + (rk ? '<span>' + esc(K.n) + ' <b class="ye">' + rk + '위</b></span>' : '') + '</div>' + rows : '';
  dlg(big ? '오늘은 큰 경기' : '지난 경기', head + (big ? '<div class="dgb">' + crest(M, 'dgc') + '<span><b>' + esc(big.why) + '</b><small>' + esc(compName(S, big.f.c)) + ' · ' + (big.f.n ? '중립 경기장' : big.f.h === me ? '홈' : '원정') + '</small></span>' + crest(op, 'dgc') + '<b class="nm">' + esc(op.n) + '</b></div>' : n ? '<p class="mu">다음 경기는 ' + dstr(n.d) + ', 상대는 ' + esc(S.C[n.h === me ? n.a : n.h].n) + '.</p>' : ''),
    big ? btn('bigauto', '코치에게 맡기기') + btn('go:tactics', '전술 짜기') + btn('bigmatch', '직접 지휘하기', 'p') : btn('go:tactics', '전술 짜기') + (mail ? btn('close', '편지 읽기', 'p') : btn('cont', '계속', 'p')), 'md'); draw();
}
