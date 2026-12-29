// 상점 화면과 메달 쓰는 자리. 상품 칸은 스토어가 가격을 준 것만 선다
import { G, reg, go, draw, dlg, close, toast, btn, ic, pic, ACT, top, back } from './core.js';
import { SHOP } from '../config-shop.js';
import { W, spend, premium, forSale, priceOf, waiting, refresh, buy, restore, store, onWallet, milestone } from '../shop.js';
import { adReady, rewarded, adGemsLeft, adGems } from '../ads.js';
import { sfx } from '../sfx.js';
import { track } from '../track.js';
export const md = '<i class="mdl"></i>';
const num = n => n.toLocaleString('en-US');
export const chip = () => '<button class="wal" data-a="shop" aria-label="상점">' + md + '<b>' + num(W.gems) + '</b></button>';
const card = (i, h, sub, act, right, cls = '') => '<button class="md6 ' + cls + '" data-a="' + act + '">' + pic('shop', i) + '<span class="grow"><b>' + h + '</b><small>' + sub + '</small></span><b class="prc">' + right + '</b></button>';
const starterOn = () => !W.owned.starter && forSale(SHOP.starter);
// @shop-starter-entry — 첫 화면과 구단 홈에 늘 서는 스타터 입구
export const starterEntry = () => starterOn() ? card(3, '스타터 봉투', '메달 500개 · 무패 도전 다시 뽑기 +1', 'pbuy:starter', priceOf(SHOP.starter), 'sten') : '';
reg('shop', { full: 1, bk: () => 0,
  v() {
    const left = adGemsLeft(), sale = [starterEntry(), !W.owned.anchor && forSale(SHOP.anchor) ? card(4, '올스타 묶음', '광고 없음 · 메달 1,000개 · 다시 뽑기 +1', 'pbuy:anchor', priceOf(SHOP.anchor)) : '', !premium() && forSale(SHOP.premium) ? card(5, '광고 없는 시즌', '경기 사이 광고가 사라지고 광고 보상은 바로 받는다', 'pbuy:premium', priceOf(SHOP.premium)) : ''].join('');
    const gems = SHOP.gems.filter(g => forSale(g.id)).map((g, i) => '<button class="gmc" data-a="pbuy:' + g.id.split('.').pop() + '">' + pic('shop', i > 2 ? 2 : i ? 1 : 0) + '<b>' + num(W.twice[g.id] ? g.n : g.n * 2) + '개</b><small>' + (W.twice[g.id] ? '메달' : '첫 구매 두 배') + '</small><b class="prc">' + priceOf(g.id) + '</b></button>').join('');
    return '<div class="wz"><header class="hd" style="--cc:#1d1a16;color:#fffaee"><button class="bk" data-a="back" aria-label="뒤로">' + ic('back') + '</button><div class="tt"><b>상점</b></div>' + chip() + '</header><div class="bd sc">'
      + sale + (left && adReady() ? card(0, '광고 보고 메달 ' + SHOP.earn.ad + '개', '오늘 ' + left + '번 남음', 'padg', ic('play')) : '') + (gems ? '<h2 class="hh">메달</h2><div class="g3">' + gems + '</div>' : waiting() ? '<div class="pn em">스토어에서 가격을 받는 중이다.<br>' + btn('pagain', '다시 받기') + '</div>' : '')
      + '<section class="pn ph"><b>메달 쓰는 곳</b>' + [['무패 도전에서 다시 뽑기', SHOP.cost.reroll], ['선수단 체력 회복', SHOP.cost.rest], ['다친 선수 바로 복귀', SHOP.cost.heal], ['이적 자금 후원', SHOP.cost.fund]].map(x => '<div class="kv"><span>' + x[0] + '</span><b class="ln2" style="gap:.4rem">' + md + x[1] + '</b></div>').join('') + '</section><div class="ln2">' + (store() ? btn('prest', '구매 복원', 'grow') : '') + btn('open_settings', '설정', 'grow') + '</div></div></div>';
  },
  after() { if (!G.ui.shv) { G.ui.shv = 1; track('shop_view', { have: W.gems, sale: forSale(SHOP.premium) ? 1 : 0 }); refresh(); } } });
const ID = k => k.indexOf('gems') ? SHOP[k] : SHOP.gems.map(g => g.id).find(x => x.split('.').pop() === k);
Object.assign(ACT, {
  shop() { G.ui.shv = 0; go('shop'); }, pagain() { refresh().then(() => draw()); }, async padg() { if (await adGems()) toast('메달 ' + SHOP.earn.ad + '개를 받았습니다.'); draw(); },
  async pbuy(k) { const r = await buy(ID(k), top().n), t = { purchased: '구매했습니다. 고맙습니다.', pending: '결제 승인을 기다리는 중입니다.', failed: '결제하지 못했습니다. 잠시 뒤 다시 눌러 주세요.', unavailable: '스토어에 연결하지 못했습니다.' }[r]; if (t) toast(t); draw(); },
  async prest() { toast({ restored: '구매를 복원했습니다.', none: '복원할 구매가 없습니다.', failed: '스토어에 연결하지 못했습니다.' }[await restore()]); draw(); }
});
// 메달이나 광고로 무언가를 받는 창. ad 가 있으면 광고 단추도 선다
let job = null;
export function offer(o) { job = o; track('gem_view', { item: o.item, n: o.n, have: W.gems, can: W.gems >= o.n ? 1 : 0 }); dlg(o.t, '<p>' + o.b + '</p><div class="ln2 mu" style="margin-top:1rem">가진 메달 ' + md + '<b>' + num(W.gems) + '</b></div>', (o.ad && adReady() ? btn('oad', premium() ? '바로 받기' : ic('play') + '광고 보기') : btn('close', '취소')) + btn('ogem', md + o.n, 'p')); }
const done = () => { const o = job; job = null; close(); if (o) { sfx('coin'); o.f(); } };
ACT.ogem = () => { if (!job) return; if (!spend(job.n, job.item)) { job = null; close(); toast('메달이 모자랍니다.'); return ACT.shop(); } done(); };
ACT.oad = async () => { if (job && await rewarded(job.item)) done(); };
export const reward = (k, n, t) => { if (milestone(k, n)) { sfx('coin'); setTimeout(() => toast(t + ' 메달 ' + n + '개를 받았습니다.'), 900); } };
onWallet(() => { document.querySelectorAll('.wal b').forEach(e => { e.textContent = num(W.gems); }); if (G.stack.length && top().n === 'shop' && !document.querySelector('#lay').children.length) draw(); });
export { back };
