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
/* 내 장면 — 우리 장면 영상 한 편을 «손님이 고른 파일»로 넣어 화면만 세운다(전 과정 시험 = qa/myclip.mjs) */
async function myScene(step) {
  state.plays = 1;
  /* file:// 로도 돈다 — 파일을 못 받고 그림도 캔버스를 막으므로 색이 도는 시험 영상 4초를 그 자리에서 찍는다 */
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 360;
  const rec = new MediaRecorder(cv.captureStream(15)), bits = [];
  rec.ondataavailable = (e) => bits.push(e.data);
  const done = new Promise((r) => { rec.onstop = r; });
  rec.start();
  for (let i = 0; i < 40; i++) { const g = cv.getContext('2d'); g.fillStyle = `hsl(${i * 9},50%,45%)`; g.fillRect(0, 0, 640, 360); // shape-ok: 시험 영상 바탕색
    await new Promise((r) => setTimeout(r, 100)); }
  rec.stop(); await done;
  await Maker.take(new File(bits, 'v', { type: rec.mimeType }));
  if (step === 'cut') return;
  UI.root().querySelector('[data-act="go"]').click();
  for (let i = 0; i < 100 && UI.root().dataset.screen !== 'my-mark'; i++) await new Promise((r) => setTimeout(r, 50));
  if (step === 'mark') return;
  Maker.draft.lines = [{ id: 'l1', role: 'r1', start: 0.4, end: 1.6, text: '범인은 이 안에 있어!' }, { id: 'l2', role: 'r2', start: 2, end: 3, text: '' }];
  await Maker.save();
  if (step === 'scene') Maker.shelf(MyClips.list[0].id);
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
    { name: 'my-intro', setup: async () => { state.plays = 1; Maker.pick('create'); }, settle: 2200 },
    { name: 'my-cut', setup: async () => { await myScene('cut'); }, settle: 900 },
    { name: 'my-mark', setup: async () => { await myScene('mark'); }, settle: 300 },
    { name: 'my-lines', setup: async () => { await myScene('lines'); }, settle: 500 },
    { name: 'my-scene', setup: async () => { await myScene('scene'); }, settle: 500 },
  ],
};
