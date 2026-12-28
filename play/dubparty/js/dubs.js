"use strict";
/* 더빙 파티 — 내 더빙: 이 폰에서 만든 최근 더빙 3편(혼자·한 폰 파티)을 기기 안(IndexedDB)에 남겨 다시 튼다.
 * 기기 밖으로 안 나간다. 방(친구 폰) 더빙은 남의 녹음이 섞여 남기지 않는다 · 오늘의 대사 한 줄도 남기지 않는다.
 * 다시 보기 = 시사(replay)를 그대로 쓴다 — 판 수·광고·보상에 안 센다(P.dub). */
const Dubs = (() => {
  const KEEP = 3, STORE = "dubs";
  let list = [];   // 최신부터 — 홈·오늘 화면이 바로 읽는다
  let dbp = null;

  function db() {
    if (!dbp) dbp = new Promise((ok, no) => {
      const r = indexedDB.open("dubparty", 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    });
    return dbp;
  }
  /** fn(저장소) 한 번 — 다 쓰인 뒤에 끝난다 */
  async function tx(mode, fn) {
    const t = (await db()).transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    return new Promise((ok, no) => { t.oncomplete = () => ok(req && req.result); t.onerror = t.onabort = () => no(t.error); });
  }
  async function load() {
    try { list = (await tx("readonly", (s) => s.getAll())).sort((a, b) => b.id - a.id); } catch (e) { list = []; }   // 저장소를 못 쓰는 기기 = 칸이 안 선다
  }

  /** 지금 판을 남긴다 — 시사를 마친 혼자·파티 판만 */
  async function keep() {
    if (!P || P.dub || P.clip.pub || P.daily || P.mode === "room") return;
    const p = P;
    try {
      const takes = await Promise.all(p.takes.map(async (t) => Object.fromEntries(await Promise.all(
        Object.entries(t).filter(([, k]) => k.blob).map(async ([id, k]) => [id, { effect: k.effect, data: await k.blob.arrayBuffer(), type: k.blob.type, recAt: k.recAt, score: k.score }])))));
      if (!takes.some((t) => Object.keys(t).length)) return;
      const id = Math.max(Date.now(), (list[0] ? list[0].id : 0) + 1);
      const rec = { id, quick: p.quick, clip: p.clip.id, mode: p.mode, players: p.players, cast: p.cast, votes: p.votes, takes };
      await tx("readwrite", (s) => { s.put(rec); list.slice(KEEP - 1).forEach((o) => s.delete(o.id)); });
      list = [rec, ...list].slice(0, KEEP);
    } catch (e) { /* 저장 불가(용량·사생활 모드) — 이번 판만 즐긴다 */ }
  }
  async function remove(id) {
    list = list.filter((d) => d.id !== id);
    try { await tx("readwrite", (s) => s.delete(id)); } catch (e) { /* 다음에 켤 때 다시 보인다 */ }
  }
  /** 다시 보기 */
  async function play(id, from) {
    const d = list.find((x) => x.id === id), found = d && clipById(d.clip);
    if (!found) return;
    const here = UI.token();
    const clip = found.my ? await MyClips.open(found.id) : found;
    if (!clip || UI.token() !== here) return;
    const takes = await Promise.all(d.takes.map(async (t) => Object.fromEntries(await Promise.all(
      Object.entries(t).map(async ([k, v]) => [k, { buffer: AudioKit.voice(await AudioKit.decodeBlob(new Blob([v.data], { type: v.type })), v.effect), recAt: v.recAt, score: v.score }])))));
    if (UI.token() !== here) return;
    // 한 줄이라도 못 읽었으면 원본을 남기고 같은 카드에서 다시 시도한다.
    if (takes.some((t) => Object.values(t).some((k) => !k.buffer))) {
      UI.toast(__t('다시 시도'));
      return;
    }
    const partner = { clip };
    if (d.quick && !await Party.partners(partner)) { UI.toast(__t('다시 시도')); return; }
    if (UI.token() !== here) return;
    Party.create(d.mode);
    Object.assign(P, { players: d.players, dub: { id, from } });
    Party.pick(clip);
    Object.assign(P, { quick: d.quick, partners: partner.partners, cast: d.cast, votes: d.votes, takes });
    Shop.track("dub_replay", {});
    Screens.premiere(0, true);
  }
  const back = () => ((P.dub.from === "daily" ? Screens.daily : P.dub.from === "mine" ? Hub.back : Screens.home)());

  /** 카드 n장(최신부터) — 없으면 빈 글자 */
  function row(n) {
    const own = list.filter((d) => clipById(d.clip)).slice(0, n);
    if (!own.length) return "";
    return __t('<section class="dubs"><div class="week-head"><b>내 더빙</b></div><div class="dub-row n{0}">{1}</div></section>', own.length, own.map((d) => {
      const c = clipById(d.clip);
      const s = d.takes.flatMap((t) => Object.values(t).map((k) => k.score));
      const day = new Date(d.id);
      return __t('<button class="dub-card" data-act="dub" data-id="{0}" aria-label="{1} 다시 보기">\n        <span class="dub-thumb"><img src="{2}" alt=""><img class="dub-play" src="{3}" alt=""></span>\n        <span class="dub-txt"><b>{4}</b><span>{5}/{6} · {7}%</span></span>\n      </button>', d.id, UI.esc(c.title), IMG(c.cuts[c.cuts.length - 1].img), IMG("ic-play"), UI.esc(c.title), day.getMonth() + 1, day.getDate(), Math.round((s.reduce((a, b) => a + b, 0) / s.length) * 100));
    }).join(""));
  }
  return { load, keep, remove, play, back, row, get list() { return list; } };
})();
