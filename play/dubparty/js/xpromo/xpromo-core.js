/* ╔══════════════════════════════════════════════════════════════════════════╗
   ║ DGL 크로스 프로모 **공용 층** — 모든 게임이 이 파일 하나를 읽는다(사본 금지). ║
   ║   JS 게임(Vite·바닐라·타이쿤 엔진·TD)은 import 하고, Godot·Unity·안드로이드 ║
   ║   네이티브는 같은 규칙을 `rules.json`(이 폴더)으로 읽는다.                     ║
   ║   게이트 = core/tools/check-xpromo-wired.mjs                                   ║
   ╚══════════════════════════════════════════════════════════════════════════╝ */
/* ★ 문법 = es2018 까지(`??`·`?.`·`catch {}` 금지) — 빌드 없는 정적 게임은 이 파일 사본을 그대로 싣고 Chrome 80 미만 웹뷰는
 *   한 글자에 모듈을 통째로 버린다(머지 스탬피드 2.0.3 t-261124-lboq). 게이트 = core/tools/crash/tla-scan.mjs moduleSyntaxOffenders */
/**
 * **DGL 게임끼리 서로 보내기(크로스 프로모)** — 링크 귀속 · 받는 쪽 판독 · 하우스 광고 차례 · 손님 카메오 차례 ·
 * 이웃 가게 코드. 정책만 갖고 화면·저장소·지갑은 모른다(타이쿤 엔진 `render/xpromo*` · 웹 게임 `xpromo-web.js` · 네이티브 어댑터가 잇는다).
 *
 * ★★ 왜 (사장님 2026-10-17 «DGL 세계관끼리 앱 레퍼러가 많이 되게»). 그전엔 타이틀 «다른 게임» 버튼 하나뿐이었고,
 *   그 링크엔 출처가 없어 «어느 게임이 어느 게임에 몇 명을 보냈나»를 잴 수 없었다. 재지 못하면 늘릴 수도 없다.
 *
 * ── 근거(2026-10-17 조사 · 커밋 본문에 출처) ────────────────────────────────────────────────
 *   · BoomBit: 크로스 프로모 설치의 **85% 는 스스로 여는 «게임 메뉴»** 에서 나온다 → 메뉴(타이틀·정산 카드)가 본체다.
 *   · Unity 퍼블리셔 A/B: 유료 광고 자리를 자사 광고로 바꾸면 ARPU 가 ~$0.01 준다 → 하우스 광고는 **전면이 못 채워질 때만**
 *     (no-fill 백필 = 비용 0). 유료 전면을 밀어내지 않는다.
 *   · SayKit(HotelMaster 앱 실측 `saykit_*.json`): 전면 뒤 120초·첫 실행 180초 띄움, **이미 깔린 앱은 빼고** 보낸다.
 *     우리 하우스 광고는 전면과 **같은 문**(`AdsHub` 일정·쿨다운 180초·세션 상한)을 지난 뒤에만 뜬다.
 *   · 방치형 상위작(Supercent·Codigames·Eatventure 앱 실측)은 자사 크로스 프로모가 없고, 하는 곳(PapaBox·SuperThumb)은
 *     메뉴 버튼 하나에 utm 없는 맨 링크다 → 우리 차별점은 «귀속이 붙은 링크» 와 «세계관 자리(카메오·흔적)» 다.
 *   · 보상(2026-12-10 사장님 «크로스프로모에 혜택 · 젬 · sns 구독»): «다른 게임» 카드를 눌러 스토어에 다녀오면 그 게임마다 젬 한 번 ·
 *     다른 DGL 게임이 보낸 설치로 들어오면 새 게임에서 젬 한 번 · SNS 채널(catalog brand.social)에 다녀오면 채널마다 젬 한 번 = `XPROMO_REWARD`.
 *     설치 확인은 하지 않는다(다녀온 것만). 카드 보상은 안드로이드만 — iOS 는 3.2.2(x)(«다른 앱 받기·광고 누르기에 보상») 반려 위험이라 끈다.
 *
 * 계측: `xpromo_view`(카드가 보였다) · `xpromo_tap`(스토어로 보냈다) · `xpromo_install`(받는 쪽 첫 실행, Play 리퍼러) ·
 *   `neighbor_redeem`. 모두 `{ from, to, place }` 를 단다. 대시보드 표 = `core/tools/metrics/xpromo-table.js`.
 */
/** 링크의 utm_medium — 받는 쪽은 이 값으로 «다른 DGL 게임이 보냈다»를 안다 */
export const XPROMO_MEDIUM = 'xpromo';
/**
 * 링크에 출처를 심는다.
 *   Play — `referrer=utm_source=<from>&utm_medium=xpromo&utm_campaign=<place>[&utm_content=<code>]`.
 *          Firebase 가 first_open 에 붙여 GA «첫 유입 소스/매체/캠페인» 이 되고, 받는 쪽 `parseXpromoReferrer` 가 읽는다.
 *   iOS  — `pt=<토큰>&ct=<from>_<place>&mt=8` (App Store Connect › 앱 분석 › 획득 › 캠페인). ct 는 40자까지.
 *   웹   — utm 쿼리.
 */
export function tagXpromoLinks(links, t) {
    const q = { utm_source: t.from, utm_medium: XPROMO_MEDIUM, utm_campaign: t.place };
    if (t.code)
        q.utm_content = t.code;
    const utm = new URLSearchParams(q).toString();
    const join = (u) => (u.includes('?') ? '&' : '?');
    const out = {};
    if (links.play)
        out.play = `${links.play}${join(links.play)}referrer=${encodeURIComponent(utm)}`;
    if (links.galaxy)
        out.galaxy = links.galaxy;
    if (links.onestore)
        out.onestore = links.onestore;
    if (links.ios) {
        out.ios = t.pt ? `${links.ios}${join(links.ios)}pt=${encodeURIComponent(t.pt)}&ct=${encodeURIComponent(`${t.from}_${t.place}`.slice(0, 40))}&mt=8` : links.ios;
    }
    if (links.web)
        out.web = `${links.web}${join(links.web)}${utm}`;
    return out;
}
/**
 * ★★ 안드로이드 스토어 선언 — 빌드가 `window.__DGL_STORE__` 에 `play`(기본) · `onestore` · `galaxy` 중 하나를 박는다
 *   (`core/tools/store/inject-store-variant.js`, 환경변수 `DGL_STORE`). 원스토어·갤럭시 스토어는 앱 안에서 Google Play 로
 *   보내는 링크를 반려 사유로 본다 → play 가 아닌 빌드는 **Play 링크가 어디서도 나가지 않는다**(원격 카탈로그에 Play 링크가
 *   들어 있어도 여기서 걸러진다). 값이 없거나 모르는 값이면 play.
 */
export const STORES = ['play', 'onestore', 'galaxy'];
export function dglStore() {
    const s = globalThis.__DGL_STORE__;
    return STORES.includes(s) ? s : 'play';
}
/** 갤럭시 스토어 상세 = 패키지명으로 바로 된다. 패키지는 Play 링크의 `id` 에서 읽는다(원격 카탈로그에 galaxy 칸이 없어도 된다) */
function galaxyFromPlay(play) {
    try {
        const id = new URL(play).searchParams.get('id');
        return id ? `https://galaxystore.samsung.com/detail/${id}` : undefined;
    }
    catch (e) {
        return undefined;
    }
}
/** 이 스토어 빌드에서 «안드로이드 앱 링크» — play 면 Play, 그 밖엔 그 스토어 것만(없으면 undefined = 보내지 않는다) */
export function androidLink(links, store = dglStore()) {
    if (store === 'play')
        return links.play;
    if (store === 'galaxy')
        return links.galaxy || (links.play ? galaxyFromPlay(links.play) : undefined);
    return links.onestore;
}
/**
 * 이 기기에서 열 링크 하나 — **이 기기의 스토어 것만.** iOS 면 App Store, 안드로이드면 이 스토어의 안드로이드 링크. 없으면 null(= 카드를 안 보낸다).
 *
 * ★★ 왜 «남은 것으로 폴백»을 걷어냈나(2026-10-28 실측): PC방 xpromo 탭 356 → 설치 7(2%). 출시작 7개 중 6개가 Play 전용이라
 *   iPhone 의 카드가 **Google Play 웹 페이지**로, iOS 판만 있는 링크가 안드로이드 폰에서 App Store 로, 웹판만 있는 게임이 앱 안에서 브라우저로 갔다.
 *   탭은 세어지지만 설치할 수 없는 곳이다. 폰은 자기 스토어로만 보낸다.
 * `desktop` = 컴퓨터 브라우저(웹 게임) — 어느 스토어 페이지든 보여 줄 수 있다(설치는 폰에서 하니 QR 대신 링크).
 */
export function pickStoreLink(links, isIOS, store = dglStore(), desktop = false) {
    if (desktop)
        return androidLink(links, 'play') || links.ios || links.web || null;
    if (isIOS)
        return links.ios || null;
    return androidLink(links, store) || null;
}
/** 설치 리퍼러(또는 웹 쿼리) 에서 «다른 DGL 게임이 보냈다»를 읽는다. 아니면 null */
export function parseXpromoReferrer(s) {
    let q;
    try {
        q = new URLSearchParams(String(s == null ? '' : s).replace(/^\?/, ''));
    }
    catch (e) {
        return null;
    }
    if (q.get('utm_medium') !== XPROMO_MEDIUM)
        return null;
    const from = (q.get('utm_source') || '').trim();
    if (!/^[a-z0-9-]{2,32}$/.test(from))
        return null;
    return { from, place: (q.get('utm_campaign') || '').slice(0, 32), code: (q.get('utm_content') || '').slice(0, 16) };
}
/**
 * **크로스 프로모·SNS 보상** — 값은 rules.json `reward` 와 같다(시험 core/tools/promo/tests/xpromo-shared.test.mjs).
 * 지갑을 모르는 이 층은 «받을 키·젬 수»만 정한다 — 게임이 젬 지갑 `earn_once(key, n)` 로 한 번씩 넣는다(Godot = dgl_xpromo.gd `rewards_due`).
 */
export const XPROMO_REWARD = { visitGems: 20, arrivalGems: 30, socialGems: 20, awaySec: 3, visitPlatforms: ['android'] };
export const rewardKey = {
    visit: (slug) => `xp:visit:${slug}`,
    arrival: () => 'xp:arrival',
    social: (id) => `xp:sns:${id}`,
};
/** SNS 채널 하나의 이 언어 링크 — url 이 문자열이면 그대로 · 사전이면 언어(앞 두 글자) → '*' → 없으면 null(그 언어엔 채널을 안 보인다) */
export function socialUrl(ch, lang = 'ko') {
    const u = ch && ch.url;
    if (typeof u === 'string')
        return u || null;
    if (!u)
        return null;
    const l = String(lang || 'ko').toLowerCase().slice(0, 2);
    return u[l] || u['*'] || null;
}
/**
 * **보상 장부(JS 판)** — Godot `dgl_xpromo.gd` 의 visit_reward·arm_visit·social·follow·resumed·rewards_due 와 같은 동작.
 * 저장소만 받는다(`store` = { get(k) → 글|null, set(k, 글) } · 웹은 localStorage). 화면·지갑은 모른다.
 * 장부 = { earned: {키: 젬}, paid: {키: 1}, pending: {key, n, at(ms), src, to} } —
 *   earned = 벌었다(키로 한 번) · paid = 게임 지갑에 넣었다(`markPaid`) · pending = 카드·채널을 눌러 나갔다(돌아오면 `resumed`).
 * 설치 확인은 안 한다 — 다녀온 것만 본다(awaySec 이상 자리를 비웠으면).
 */
export const REWARD_BOOK_KEY = 'dgl-xpromo-reward-v1';
export function makeRewardBook(store, opts) {
    const o = opts || {};
    const R = o.rules || XPROMO_REWARD;
    const key = o.key || REWARD_BOOK_KEY;
    const self = o.self || '';
    const track = o.track || function () { };
    function read() {
        let d = null;
        try {
            d = JSON.parse(store.get(key) || 'null');
        }
        catch (e) {
            d = null;
        }
        if (!d || typeof d !== 'object')
            d = {};
        if (!d.earned || typeof d.earned !== 'object')
            d.earned = {};
        if (!d.paid || typeof d.paid !== 'object')
            d.paid = {};
        return d;
    }
    function save(d) {
        try {
            store.set(key, JSON.stringify(d));
        }
        catch (e) { /* 저장 못 하면 다음에 또 받을 뿐 */ }
    }
    function earn(k, n, src, to) {
        const d = read();
        delete d.pending;
        if (d.earned[k] === undefined) {
            d.earned[k] = n;
            save(d);
            track('xpromo_reward', { from: self, to: to || '', place: src || '', n: n });
            return n;
        }
        save(d);
        return 0;
    }
    function arm(k, n, src, to, now) {
        const d = read();
        d.pending = { key: k, n: n, at: now, src: src, to: to };
        save(d);
    }
    return {
        /** 이 게임 카드에 걸린 젬 — 이 기기(platform)가 받을 수 있고 안 받았으면 visitGems, 아니면 0(배지 없음) */
        visitGems: function (slug, platform) {
            if (!slug || slug === self || R.visitPlatforms.indexOf(platform) < 0)
                return 0;
            return read().earned[rewardKey.visit(slug)] === undefined ? R.visitGems : 0;
        },
        /** 카드를 눌러 스토어로 나간다 */
        armVisit: function (slug, platform, now) {
            if (this.visitGems(slug, platform) > 0)
                arm(rewardKey.visit(slug), R.visitGems, 'visit', slug, now === undefined ? Date.now() : now);
        },
        /** SNS 채널(catalog brand.social) — 이 언어 링크가 있는 것만 [{id, name, url, gems}] */
        social: function (channels, lang) {
            const e = read().earned;
            const out = [];
            const list = Array.isArray(channels) ? channels : [];
            for (let i = 0; i < list.length; i++) {
                const c = list[i];
                const url = socialUrl(c, lang);
                if (!url || !c.id)
                    continue;
                out.push({ id: c.id, name: c.name || c.id, url: url, gems: e[rewardKey.social(c.id)] === undefined ? R.socialGems : 0 });
            }
            return out;
        },
        /** SNS 채널을 눌러 나간다 */
        armSocial: function (id, now) {
            if (id && read().earned[rewardKey.social(id)] === undefined)
                arm(rewardKey.social(id), R.socialGems, 'social', 'sns:' + id, now === undefined ? Date.now() : now);
        },
        /** 다른 DGL 게임이 보낸 설치로 들어왔다 — 번 젬(이미 받았으면 0) */
        arrival: function (from) {
            return earn(rewardKey.arrival(), R.arrivalGems, 'arrival', from || '');
        },
        /** 앱·탭으로 돌아왔다 — 나간 지 awaySec 이상이면 번다 · 번 젬(없으면 0). 바로 돌아왔으면 무장만 푼다 */
        resumed: function (now) {
            const d = read();
            const p = d.pending;
            if (!p || typeof p !== 'object')
                return 0;
            const t = now === undefined ? Date.now() : now;
            if (t - (typeof p.at === 'number' ? p.at : t) < R.awaySec * 1000) {
                delete d.pending;
                save(d);
                return 0;
            }
            return earn(String(p.key), Number(p.n) || 0, p.src, p.to);
        },
        /** 벌었는데 아직 지갑에 안 넣은 것 [{key, n}] — 게임이 지갑에 넣고 `markPaid(key)` */
        due: function () {
            const d = read();
            const out = [];
            for (const k in d.earned)
                if (!d.paid[k])
                    out.push({ key: k, n: Number(d.earned[k]) || 0 });
            return out;
        },
        markPaid: function (k) {
            const d = read();
            d.paid[k] = 1;
            save(d);
        },
        /** 받았나(배지 끄기) */
        earned: function (k) {
            return read().earned[k] !== undefined;
        },
    };
}
// armMs: 하우스 광고 «받기» 무장 지연 — 안 부른 카드가 연타 중에 떠서 눌린다(GA 28일: 본 254명 중 107명 42% 탭 → 설치 1명 0.9%)
export const HOUSE_AD_POLICY = { maxPerSession: 1, cooldownMs: 600000, armMs: 800 };
/** 카드가 뜬 지 armMs 가 지났나 — 지나기 전 «받기» 는 눌려도 아무 일 없다(닫기·바깥 탭은 바로 된다) */
export function houseAdArmed(openedAt, now, p = HOUSE_AD_POLICY) {
    return now - openedAt >= p.armMs;
}
/**
 * 전면이 **못 채워졌을 때** 하우스 광고를 띄울까. 전면 일정 문(`AdsHub`)을 이미 지났다는 전제다.
 * 이유가 «채울 광고 없음»(`not-ready`·`error`) 일 때만 — 정책상 막힌 날(schedule·cooldown·warmup·cap)엔 안 띄운다.
 */
export function houseAdDue(reason, st, now, p = HOUSE_AD_POLICY) {
    if (reason !== 'not-ready' && reason !== 'error')
        return false;
    if (p.maxPerSession <= 0 || st.shown >= p.maxPerSession)
        return false;
    if (st.lastAt > 0 && now - st.lastAt < p.cooldownMs)
        return false;
    return true;
}
/**
 * 보낼 수 있는 게임 — 출시됐고 링크가 있고 «내 것»이 아닌 것.
 * `self` 는 slug 하나 또는 «내가 품은 slug 목록»이다 — 모음 앱은 안에 든 일(다른 slug)도 내 것이라 같이 뺀다.
 */
export function promotable(games, self, device, publisher) {
    /* ★ 퍼블리셔 — 다른 회사(계정) 게임은 «다른 게임» 목록에 안 낸다(애플 4.3: 계정 건너 닮음·우회로 보인다 · core/tools/lib/publisher.mjs 규칙 5).
       publisher 를 주면 카탈로그 항목의 publisher(없으면 dgl)가 같은 것만. 안 주면 예전 그대로(거르지 않음). */
    const samePub = (g) => !publisher || (g.publisher || 'dgl') === publisher;
    const mine = new Set(Array.isArray(self) ? self : [self]);
    const store = dglStore();
    /* 기기를 알려 주면(`ios` | `android` | `desktop`) 그 기기에서 **열 수 있는 링크가 있는 게임만** — 못 여는 카드는 만들지 않는다.
       play 가 아닌 스토어 빌드는 그 스토어에 올라간 게임만 — 링크가 없는 게임은 카드째 숨긴다 */
    const has = (l) => !!l && (device
        ? !!pickStoreLink(l, device === 'ios', store, device === 'desktop')
        : !!(store === 'play' ? l.play || l.ios || l.web : androidLink(l, store)));
    return games.filter((g) => samePub(g) && !mine.has(g.slug) && g.status === 'released' && has(g.links));
}
// ── 출시 전 베타 초대 ─────────────────────────────────────────────────────────────
/**
 * **«먼저 해 보기»** — 카탈로그에서 `status: 'beta'` 인 게임(아직 안 나온 새 게임)으로 우리 플레이어를 초대한다.
 * SOT = core/docs/closed-beta/README.md. 링크 = `links.beta`(안드로이드 — 테스터 풀 구글 그룹·옵트인) · `links.betaIos`(TestFlight 공개 링크).
 * ★ 왜 정산 뒤 한 장인가: «다른 게임» 메뉴는 28일에 12명만 열었다(GA `xpromo_view`). 메뉴 카드만으로는 초대가 안 보인다.
 * ★ 기기당 **한 번**, 셋째 날부터, 승급한 날은 뺀다(축하가 주인공). 전면 광고가 뜬 날도 뺀다 — 부르는 쪽이 «광고 안 뜬 날»에만 묻는다.
 * ★ 그 언어 문구가 카탈로그에 없으면 안 띄운다(읽을 수 없는 카드보다 없는 카드가 낫다). 한국어는 원문이라 늘 있다.
 * ★ 보상을 걸지 않는다(Play «다른 앱 설치 유도» · Apple 3.2.2). Play 가 아닌 스토어 빌드는 Play 쪽 베타로 안 보낸다.
 */
export const BETA_INVITE = { fromDay: 3 };
/**
 * **테스터 보상** (2026-11-03 사장님 «돈 안 쓰고 제보·테스터 늘리기 = 인게임 보상») — 첫 랭크업 문턱의 몇 %를 그 게임 코인으로.
 * 의견 보내기 = 하루 한 번 5% (알맹이 minLen 자 이상·반복 아님일 때만 — 판정은 위젯 rewardable) · 베타 빌드 첫 실행 = 한 번 25%. 별점·리뷰와 엮지 않는다.
 * 엔진 `core/testerReward` 가 쓰고, 초대 카드(`render/betaInvite`)가 같은 숫자를 보여 준다. SOT = core/docs/closed-beta/README.md §2
 */
export const TESTER_REWARD = { feedbackRate: 0.05, testerRate: 0.25, minLen: 10 };
/** 이 기기 플랫폼의 베타 링크 — 없으면 null(웹·포털은 베타 트랙이 없다) */
export function betaLink(g, platform) {
    const l = g.links || {};
    if (platform === 'ios')
        return l.betaIos || null;
    if (platform === 'android')
        return dglStore() === 'play' ? l.beta || null : null;
    return null;
}
/** 초대할 수 있는 베타 게임 — 내 것이 아니고, 이 플랫폼 링크가 있고, 이 언어 문구가 있는 것 */
export function betaInvites(games, self, platform, lang = 'ko') {
    const mine = new Set(Array.isArray(self) ? self : [self]);
    const low = String(lang || 'ko').trim().toLowerCase();
    /* 언어 후보 = 그대로 · 중국어는 번체/간체 · 앞 두 글자 (엔진 promoCatalog.catalogLangs 와 같은 순서) */
    const cands = new Set([low, low.startsWith('zh') ? (/hant|tw|hk|mo/.test(low) ? 'zh-hant' : 'zh-hans') : '', low.slice(0, 2)].filter(Boolean));
    const hasLang = (g) => low.startsWith('ko') || Object.keys(g.i18n || {}).some((k) => cands.has(k.toLowerCase()));
    return games.filter((g) => !mine.has(g.slug) && g.status === 'beta' && betaLink(g, platform) && hasLang(g));
}
/** 오늘 초대 카드를 띄울까 — 본 적 없고, 셋째 날부터, 승급한 날이 아니면 */
export function betaInviteDue(day, stagedUp, seen, p = BETA_INVITE) {
    return !seen && !stagedUp && day >= p.fromDay;
}
/** 돌려 가며 하나 — 같은 게임만 계속 보이면 두 번째부터는 안 읽힌다 */
export function rotatePick(list, next) {
    if (!list.length)
        return null;
    return list[((next % list.length) + list.length) % list.length];
}
// ── 정산 손님 카메오 차례 ─────────────────────────────────────────────────────────
/**
 * 오늘 정산에 «다른 가게 사람이 들렀다» 카드를 실을까.
 * ★ 매일 실으면 정산이 광고판이 된다 — 3일에 한 번(첫 3일은 안내 중이라 뺀다), 승급한 날은 축하가 주인공이라 뺀다.
 *   카드 하나는 «읽는 칸» 맨 끝(랭크 게이지 아래)에 앉는다: 고를 것(내일 준비)보다 앞에 오지 않는다.
 */
export function cameoDue(day, stagedUp, every = 3, fromDay = 3) {
    if (every <= 0 || stagedUp)
        return false;
    return day >= fromDay && day % every === 0;
}
// ── 이웃 가게 코드 ────────────────────────────────────────────────────────────────
/** 이웃 가게 코드 = 가게 앞글자 2자 + 내 초대코드 6자. 가게 앞글자로 어느 게임 코드인지 안다 */
export const NEIGHBOR_PREFIX_LEN = 2;
export function makeNeighborCode(prefix, inviteCode) {
    return `${prefix.toUpperCase()}-${inviteCode.toUpperCase()}`;
}
/** 넣은 코드 → `{ prefix, code }`. 형식이 아니면 null (8자 · 앞 2자는 가게) */
export function parseNeighborCode(raw, isValidCode) {
    const s = String(raw == null ? '' : raw).toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (s.length !== NEIGHBOR_PREFIX_LEN + 6)
        return null;
    const prefix = s.slice(0, NEIGHBOR_PREFIX_LEN);
    const code = s.slice(NEIGHBOR_PREFIX_LEN);
    if (!/^[A-Z]{2}$/.test(prefix) || !isValidCode(code))
        return null;
    return { prefix, code };
}
/**
 * 이웃 가게 코드 넣기 — 넣은 쪽에서만 준다(설치 조건 보상이 아니다). 같은 가게는 평생 1회, 자기 가게 코드는 안 받는다.
 * `shops` = 앞글자 → slug (카탈로그 `code` 칸).
 */
export function redeemNeighbor(rec, raw, self, shops, isValidCode) {
    const p = parseNeighborCode(raw, isValidCode);
    if (!p)
        return { ok: false, reason: 'format' };
    const from = shops.get(p.prefix);
    if (!from)
        return { ok: false, reason: 'unknown' };
    if (from === self)
        return { ok: false, reason: 'own' };
    const base = rec && rec.v === 1 ? { v: 1, got: { ...rec.got } } : { v: 1, got: {} };
    if (base.got[from])
        return { ok: false, reason: 'already' };
    base.got[from] = `${p.prefix}${p.code}`;
    return { ok: true, rec: base, from };
}
