/* 더빙 파티 — DGL 게임끼리 서로 보내기. 공용 층(js/xpromo/ = social/promo/xpromo 사본 · core/tools/promo/sync.mjs)을 잇는 얇은 한 장.
 * 모듈이라 다른 화면 코드보다 늦게 선다 — 화면 쪽은 window.XP 가 있을 때만 부른다(없으면 그 자리가 비고 게임은 그대로 돈다). */
import { initXpromo, lineOf, maybeHouseAd, moreGamesLabel, openMoreGames, others, sendTo, txt } from './xpromo/xpromo-web.js';

const self = 'dubparty';
const track = (n, p) => { if (window.DGL) window.DGL.track(n, p); };

function boot(catalog) {
  initXpromo({ self, track, catalog, gemIcon: 'assets/img/ic-gem.webp', onReward: (key, n) => Shop.earn(n, 'xpromo') });
  const seen = new Set();

  /** 홈 맨 아래 한 줄 — 목록 맨 앞 게임. 단추는 스토어로, 나머지는 목록을 연다 */
  const row = (box) => {
    const g = others()[0];
    if (!box || !g) return;
    const el = document.createElement('div');
    el.className = 'xp-row';
    const main = document.createElement('button');
    main.className = 'xp-main';
    const im = document.createElement('img');
    im.src = g.iconUrl; im.alt = ''; im.onerror = () => im.remove();
    const tx = document.createElement('span');
    const b = document.createElement('b'); b.textContent = txt(g, 'title');
    const s = document.createElement('small'); s.textContent = lineOf(g);
    tx.append(b, s); main.append(im, tx);
    main.onclick = () => openMoreGames();
    const get = document.createElement('button');
    get.className = 'btn btn-blue btn-sm'; get.textContent = txt(catalog.ui, 'get');
    get.onclick = () => sendTo(g, 'more_games');
    el.append(main, get);
    box.append(el);
    if (!seen.has(g.slug)) { seen.add(g.slug); track('xpromo_view', { from: self, to: g.slug, place: 'more_games' }); }
  };

  window.XP = { row, more: openMoreGames, label: moreGamesLabel, house: () => maybeHouseAd('not-ready') };
  const home = document.querySelector('.hub-home');   // 홈이 먼저 그려졌으면 지금 채운다
  if (home && home.dataset.xp) row(home);
}

fetch(new URL('./xpromo/catalog.json', import.meta.url)).then((r) => r.json()).then(boot).catch(() => { /* 목록을 못 읽으면 자리만 빈다 */ });
