"use strict";
/* 더빙 파티 — 원음 가이드·대사 시각의 언어 한 곳.
 * 대사 글자는 화면 언어(i18n.js LANG)로 나오는데, 원음 mp3 와 시각(start·end·dur·cuts t)이 한국어 박자면
 * 차오르는 막대·타이밍 점수·원음이 글자와 어긋난다 → 화면 언어에 구운 원음이 있으면 그 시각을 클립에 덮고 그 mp3 를 쓴다.
 * 표 = data/clips-timing.js(tools/guide-tts.mjs --lang 이 굽는다) · mp3 = assets/clips/<clip>/<lang>/<line>.mp3.
 * 그 언어 표에 없는 클립(원문이 이미 외국어인 navi 등)·한국어 = 원래 값·원래 mp3. 시각을 읽는 곳(부스·시사·내보내기·장면)은
 * 전부 CLIPS 를 거치므로 여기서 한 번 덮으면 따라온다. */
const ClipLocale = (() => {
  const lang = typeof LANG === "string" ? LANG : "ko";
  const table = (lang !== "ko" && window.CLIPS_TIMING && window.CLIPS_TIMING[lang]) || {};
  /** 클립 하나를 화면 언어 시각으로(없으면 그대로) — 원본 CLIPS_DATA 는 건드리지 않는다 */
  function apply(clip) {
    const t = table[clip.id];
    if (!t) return clip;
    return {
      ...clip,
      guideLang: lang,
      dur: t.dur,
      lines: clip.lines.map((l) => (t.lines[l.id] ? { ...l, start: t.lines[l.id][0], end: t.lines[l.id][1] } : l)),
      cuts: clip.cuts.map((c, i) => (t.cuts[i] != null ? { ...c, t: t.cuts[i] } : c)),
    };
  }
  /** 원음 한 줄 주소 */
  const guideUrl = (clipId, lineId) => `assets/clips/${clipId}/${table[clipId] ? lang + "/" : ""}${lineId}.mp3`;
  return { apply, guideUrl, lang: () => (Object.keys(table).length ? lang : "ko") };
})();
