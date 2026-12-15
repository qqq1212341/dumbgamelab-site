/* shoot.scenario.js — 더빙 파티 눈검증·폰 터치 UI 촬영 상태(core/tools/shoot.js · check-touch-ui 가 읽는다).
 * 녹음은 마이크 없이 «가짜 테이크»(무음 버퍼 + 대사 시각)로 채워 화면만 세운다 — 진짜 녹음 흐름은 qa/flow.mjs. */
function fakeTakes() {
  const ac = AudioKit.ac();
  P.players.forEach((_, i) => {
    for (const l of Party.linesOf(i)) {
      const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * 2), ac.sampleRate);
      P.takes[i][l.id] = { buffer, recAt: l.start - 1, span: { on: 1 + 0.1 * i, off: 1 + (l.end - l.start) }, score: 0.92 - 0.14 * i };
    }
  });
}
function party3() {
  Game.clips('party');
  P.players.push({ name: '햄찌', av: 2 });
  Game.pickClip(CLIPS[0]);
}
window.__dglShoot = {
  beforeEach: async function () { try { localStorage.clear(); } catch (e) { /* 새 판으로 */ } },
  states: [
    { name: 'home', setup: async () => {}, settle: 600 },
    { name: 'clips', setup: async () => { Game.clips('solo'); }, settle: 400 },
    { name: 'roles', setup: async () => { party3(); }, settle: 500 },
    { name: 'handoff', setup: async () => { party3(); Game.startRecording(); }, settle: 400 },
    { name: 'booth', setup: async () => { party3(); Screens.booth(0, 0); }, settle: 600 },
    { name: 'greenroom', setup: async () => { party3(); fakeTakes(); Screens.greenroom(); }, settle: 400 },
    { name: 'popcorn', setup: async () => { party3(); fakeTakes(); Screens.popcorn(); }, settle: 1500 },
    { name: 'premiere', setup: async () => { party3(); fakeTakes(); Screens.premiere(0); }, settle: 3200 },
    { name: 'vote', setup: async () => { party3(); fakeTakes(); Screens.vote(1); }, settle: 400 },
    { name: 'curtain', setup: async () => { party3(); fakeTakes(); P.votes = [1, 0, 0]; Screens.curtain(); }, settle: 600 },
  ],
};
