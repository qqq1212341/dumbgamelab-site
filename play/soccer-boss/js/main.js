// 부팅 · 화면 배율(세로 43×72rem) · 누름 위임 · 저장 · 계속 단추
import { G, $, SC, ACT, GROUPS, go, back, draw, page, top, close, dlg, menu, toast, emit, btn } from './ui/core.js';
import { advance, rngOf, todayFx } from './sim/day.js';
import { my } from './sim/world.js';
import { dfull, dstr } from './sim/money.js';
import * as store from './store.js';
import './ui/menu.js';
import './ui/office.js';
import './ui/squad.js';
import './ui/tactics.js';
import './ui/player.js';
import './ui/world.js';
import './ui/search.js';
import { landing } from './ui/draft.js';
import { track } from './track.js';
import { optOf } from './ui/menu.js';
import { big, urgent, playMine } from './sim/fast.js';
import { digest } from './ui/digest.js';
import { openMatch, pauseMatch } from './ui/match.js';
import { chip } from './ui/shop.js';
import { initShop } from './shop.js';
import { initAds } from './ads.js';
import { initNotify } from './notify.js';
import { initInvite, canInvite, openInvite } from './invite.js';
import { initSound, sfx, bed, setSound } from './sfx.js';
import { seasonDone } from './hooks.js';
const app = $('#app');
function fit() {
  const w = Math.min(innerWidth, innerHeight * .72), h = innerHeight;
  app.style.width = w + 'px'; app.style.height = h + 'px'; G.W = w; G.H = h; G.X = (innerWidth - w) / 2;
  document.documentElement.style.fontSize = Math.min(w / 43, h / 72) + 'px'; if (SC[top() && top().n] && SC[top().n].size) SC[top().n].size();
}
G.pt = e => ({ x: e.clientX - G.X, y: e.clientY });
addEventListener('resize', fit); fit();
// 편지·규칙 층이 돌려주는 이동 주문
G.open = o => { const k = o.go; if (k === 'transfers') return go('search'); if (ACT['open_' + k]) return ACT['open_' + k](o); if (k === 'player') return go('player', { id: o.p }); if (SC[k]) return go(k); };
Object.assign(ACT, {
  nav(k) { const g = GROUPS[k]; go(g.find(n => !SC[n].h || !SC[n].h(G.S))); }, go(v) { go(v); }, back, close, x() {}, page(v) { page(+v); },
  ps(v) { go('player', { id: +v }); }, club(v) { go('club', { id: +v }); }, fx(v) { go('fx', { id: +v }); },
  pages() { let g = SC[top().n].g; if (typeof g === 'function') g = g(G.S, top().p); menu('화면 고르기', (GROUPS[g] || []).filter(n => SC[n] && !(SC[n].h && SC[n].h(G.S))).map(n => ['go:' + n, SC[n].s(G.S, {}) && n !== 'mail' ? (SC[n].nm || SC[n].s(G.S, {})) : '받은 편지함', n === top().n ? 'ac' : ''])); },
  info() { const s = SC[top().n]; dlg('도움말', '<p style="line-height:1.55">' + (s.help || '아래 단추로 홈, 편지, 구단, 영입, 세계를 오갑니다. 화면을 좌우로 밀면 옆 화면으로 넘어갑니다. 진행하기를 누르면 날짜가 지나갑니다.') + '</p>'); },
  menu() { menu('메뉴', [['go:manager', '감독 프로필'], ['info', '도움말'], ['save', '저장하기'], ['shop', '상점']].concat(canInvite() ? [['invite', '친구 초대']] : []).concat([['open_settings', '설정'], ['totitle', '첫 화면으로']]).concat(window.DGL_FEEDBACK ? [['fb" data-dgl-feedback="1', '의견 보내기']] : []).concat([['close', '게임으로 돌아가기', 'p']])); },
  invite() { close(); openInvite(); }, async save() { close(); await save(1); }, async totitle() { await save(); G.stack = []; go('title'); }, cont
});
let saving = null;
export async function save(say) { if (!G.S || G.S.demo) return; try { await store.put(G.slot || 'a', G.S); if (say) toast('저장했다.'); } catch (e) { toast('저장하지 못했다. 기기 저장 공간을 확인해야 한다.'); } }
const later = () => { season(); clearTimeout(saving); saving = setTimeout(save, 700); };
G.save = save;
let sn = null; const season = () => { const S = G.S; if (!S || S.demo) return; if (sn && sn[0] === G.slot && S.sn > sn[1]) seasonDone(S); sn = [G.slot, S.sn]; };
const tick = () => new Promise(r => setTimeout(r, 16));
async function cont() {                                             // 편지가 오거나 경기 날이 될 때까지 넘긴다
  const S = G.S; if (G.busy || !S) return; close(); const quickly = optOf('pace') === 1 && S.me.club >= 0 && !S.vac, u = S.mail.find(m => !m.rd && m.id !== G.ui.mail && (!quickly || urgent(m))); if (u && !G.skip) { G.ui.mail = u.id; G.stack = []; return go('mail'); }
  G.busy = 1; app.classList.add('busy'); let n = 0, o;
  if (quickly) { const f = todayFx(S); if (f && G.big === S.sn + '.' + f.i) { G.busy = 0; app.classList.remove('busy'); return openMatch(f); } return contFast(S); }
  try { for (;;) { const from = S.mail.length ? S.mail[0].id : 0; o = advance(S); if (o.k === 'match' && S.vac) { const m = await import('./sim/day.js'); m.wrap(S, r => m.settle(S, r, o.f, m.simFx(S, r, o.f))); continue; } if (o.k === 'match' || o.k === 'must') break; n++; const e = $('.go .dt'); if (e) e.textContent = dfull(S.day); await tick(); if (S.vac) { if (n > 60) break; continue; } if ((S.mail.length && S.mail[0].id !== from) || n >= 7) break; } } finally { G.busy = 0; app.classList.remove('busy'); }
  if (o.k === 'match') return openMatch(o.f);
  const m = o.k === 'must' ? o.m : S.mail.find(m => !m.rd); if (m) { G.ui.mail = m.id; G.stack = []; go('mail'); } else draw(); if (o.k === 'must') toast('먼저 답해야 하는 편지가 있다.'); later();
}
// 중요한 날만: 평범한 경기는 내 전술 그대로 치르고, 큰 경기·답할 편지·이사회 소식·다섯 경기 묶음에서만 멈춘다
async function contFast(S) {
  const done = [], d0 = S.day, seen = S.mail.length ? S.mail[0].id : 0; let o, m = null, why = '';
  try { for (;;) { o = advance(S); if (o.k === 'match') { why = big(S, o.f); if (why) { G.big = S.sn + '.' + o.f.i; break; } playMine(S, o.f); done.push(o.f); } else if (o.k === 'must') { m = o.m; break; }
    const e = $('.go .dt'); if (e) e.textContent = dfull(S.day);  await tick(); m = S.mail.find(x => x.id > seen && !x.rd && urgent(x)); if (m || S.me.club < 0 || done.length >= 5 || S.day - d0 >= 35) break; } } finally { G.busy = 0; app.classList.remove('busy'); }
  G.stack = []; if (m) { G.ui.mail = m.id; go('mail'); } else go(S.me.club < 0 ? 'mail' : 'home'); later();
  if (done.length || o.k === 'match') digest(S, done, o.k === 'match' ? { f: o.f, why } : null, !!m);
}
ACT.bigmatch = () => { close(); const f = todayFx(G.S); if (f) openMatch(f); }; ACT.bigauto = () => { close(); const S = G.S, f = todayFx(S); if (!f) return; playMine(S, f); draw(); later(); digest(S, [f], null, false); };
ACT.vac = v => { const S = G.S; S.vac = v === 'm' ? 0 : +v; close(); cont(); };
const SND = { nav: 'page', go: 'page', ppg: 'page', mail: 'page', mv: 'page', ps: 'open', club: 'open', menu: 'open', shop: 'open', dput: 'stick', dpick: 'stick', wn: 'page', x: 'fail' };
app.addEventListener('click', e => { if (G.drag) return; const b = e.target.closest('[data-a]'); if (b) { if (b.disabled || G.busy) return; const s = b.dataset.a, i = s.indexOf(':'); const k = i < 0 ? s : s.slice(0, i); sfx(SND[k] || 'tap'); emit(k, i < 0 ? undefined : s.slice(i + 1), b); if (G.S && !G.live) later(); return; } const sh = e.target.closest('.shade'); if (sh && e.target === sh && sh.dataset.shade === '1') close(); });
app.addEventListener('input', e => { const b = e.target.closest('[data-i]'); if (b) { const [k, v] = b.dataset.i.split(':'); emit(k, b.value, b, v); } });
let sw = null; app.addEventListener('pointerdown', e => { sw = e.target.closest('.main') && !e.target.closest('[data-drag],canvas,input') ? G.pt(e) : null; });
app.addEventListener('pointerup', e => { if (!sw) return; const p = G.pt(e), dx = p.x - sw.x, dy = p.y - sw.y; sw = null; if (Math.abs(dx) > G.W * .12 && Math.abs(dx) > Math.abs(dy) * 2.2) { G.drag = 1; setTimeout(() => { G.drag = 0; }, 60); page(dx < 0 ? 1 : -1); } });
addEventListener('keydown', e => { if (e.key === 'Escape') back(); }); window.__dglBack = back;
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseMatch(); save(); } }); addEventListener('blur', () => pauseMatch()); addEventListener('pagehide', () => save());
window.__sb = { G, page, go, draw, SC, ACT, emit, cont, my, rngOf, store, btn };
G.wal = chip; G.bed = n => bed(n === 'match' && G.ui.match && G.ui.match.M ? 'crowd' : 'bgm_main'); G.onOpt = (k, v) => { if (k === 'snd') setSound(v); }; initSound(); initShop(); initAds(); initInvite(); initNotify();
go(landing()); app.classList.add('on'); track('title_view', { screen: landing() });
