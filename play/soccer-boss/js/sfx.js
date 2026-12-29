// 소리: Web Audio 한 벌. 로컬 무음·앱이 뒤로 가면 멈춤은 js/audio-env.js 가 맡는다. 첫 손짓 뒤에 켠다.
import * as store from './store.js';
const N = { page: 3, stick: 2, kick: 3 }, VOL = { tap: .4, open: .4, page: .5, stick: .6, coin: .5, fail: .4, kick: .35, whistle: .45, whistle_end: .45, goal: .7, goal_against: .6, win: .6, crowd: .3, bgm_main: .3 };
let ctx = null, out = null, on = true; const buf = {}, loops = {}, at = {}; let want = 'bgm_main';
const load = k => buf[k] || (buf[k] = fetch('assets/audio/' + k + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => { const p = ctx.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(() => {}); })).catch(() => { delete buf[k]; return null; }));
function play(k, vol, loop) { return load(k).then(b => { if (!b || !on) return null; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = !!loop; g.gain.value = loop ? 0 : vol; if (loop) g.gain.linearRampToValueAtTime(vol, ctx.currentTime + .8); s.connect(g); g.connect(out); s.start(); return { s, g }; }); }
export function sfx(k) { if (!ctx || !on || document.hidden) return; const now = Date.now(); if (now - (at[k] || 0) < 45) return; at[k] = now; play(N[k] ? k + '_' + (1 + Math.floor(Math.random() * N[k])) : k, VOL[k] || .5); }
function stop(k) { const l = loops[k]; if (!l) return; delete loops[k]; l.then(x => { if (!x) return; x.g.gain.cancelScheduledValues(ctx.currentTime); x.g.gain.setTargetAtTime(0, ctx.currentTime, .25); x.s.stop(ctx.currentTime + 1.2); }); }
// 바탕 소리는 하나만: 평소 bgm_main, 경기장에서는 관중 소리
export function bed(k) { want = k; if (!ctx || !on) return; for (const x of Object.keys(loops)) if (x !== k) stop(x); if (k && !loops[k]) loops[k] = play(k, VOL[k], true); }
const heard = v => !(window.DGL_AUDIO ? window.DGL_AUDIO.muted(!v) : !v);
export function setSound(v) { if (window.DGL_AUDIO) window.DGL_AUDIO.setOverride(!v); on = heard(v); if (!ctx) return; if (on) bed(want); else Object.keys(loops).forEach(stop); }
export function initSound() {
  const o = store.opt.get(); on = heard(o.snd == null || !!o.snd);
  const wake = () => { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); out = ctx.createGain(); out.connect(ctx.destination); ['tap', 'open', 'page_1', 'page_2', 'page_3'].forEach(load); bed(want); } if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {}); };
  ['pointerdown', 'keydown', 'touchend'].forEach(e => addEventListener(e, wake, true));
}
