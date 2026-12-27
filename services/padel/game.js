// Rendering, input and HUD. All rules live in sim.js.
(function () {
  const cv = document.getElementById('c'), g = cv.getContext('2d'), $ = (id) => document.getElementById(id);
  const { HW, HL, NET, SERVICE } = window.Padel;
  const C = { sky: '#0d1b2a', floor: '#16324a', court: '#1f6fd6', court2: '#2a7ce6', line: '#f4f8ff', steel: '#0a121c', you: '#ffcf3f', them: '#ff6b5e', ball: '#e4ff3a', glass: '190,230,255' };
  let W = 0, H = 0, D = 1, F = 1, cam, m = null, started = false, shake = 0, slow = 0;
  const trail = [], fx = [];

  function resize() {
    D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = W * D; cv.height = H * D;
    const tall = H > W;
    cam = tall ? { y: 17, z: -18.5, p: 0.76 } : { y: 8.2, z: -19, p: 0.42 };
    F = 1; cam.cx = W / 2; cam.oy = 0;
    const a = pr(-HW, 0, -HL), b = pr(HW, 0, -HL), t = pr(0, 4, HL), u = pr(0, 0, -HL);
    F = Math.min(W * (tall ? 0.95 : 0.8) / (b.x - a.x), H * (tall ? 0.7 : 0.8) / (u.y - t.y));
    const t2 = pr(0, 4, HL), u2 = pr(0, 0, -HL);
    cam.oy = H * (tall ? 0.47 : 0.54) - (t2.y + u2.y) / 2;
  }
  function pr(x, y, z) {
    const dy = y - cam.y, dz = z - cam.z, c = Math.cos(cam.p), s = Math.sin(cam.p);
    const Z = dz * c - dy * s, Y = dy * c + dz * s, k = F * 1000 / Z;
    return { x: cam.cx + x * k, y: H / 2 - Y * k + (cam.oy || 0), k };
  }
  const path = (pts) => { g.beginPath(); pts.forEach((p, i) => { const q = pr(...p); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); };
  const poly = (pts, fill) => { path(pts); g.closePath(); g.fillStyle = fill; g.fill(); };
  function line(a, b, w, col) { const p = pr(...a), q = pr(...b), r = (p.k + q.k) / 2 * w / 2; const n = Math.max(0.6, r); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.lineWidth = n * 2; g.strokeStyle = col; g.stroke(); }

  function mesh(a, b, y0, y1, al) {
    const n = Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.4), at = (i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n];
    g.strokeStyle = `rgba(150,175,200,${al})`; g.lineWidth = Math.max(0.5, pr(a[0], 0, a[1]).k * 0.012); g.beginPath();
    for (let i = 0; i <= n; i++) { const [x, z] = at(i), p = pr(x, y0, z), q = pr(x, y1, z); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); }
    for (let y = y0; y <= y1 + 0.01; y += 0.33) { const p = pr(a[0], y, a[1]), q = pr(b[0], y, b[1]); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); }
    g.stroke();
  }
  function pane(a, b, y1, al) {
    poly([[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], `rgba(${C.glass},${al})`);
    const s = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
    poly([s(0.15, 0), s(0.3, 0), s(0.62, y1), s(0.47, y1)], `rgba(255,255,255,${al * 0.7})`);
    for (const q of [a, b]) line([q[0], 0, q[1]], [q[0], y1, q[1]], 0.05, C.steel);
    line([a[0], y1, a[1]], [b[0], y1, b[1]], 0.05, C.steel);
  }
  function backWall(sg, al) {
    for (let x = -5; x < 5; x += 2) pane([x, sg * HL], [x + 2, sg * HL], 3, al);
    mesh([-5, sg * HL], [5, sg * HL], 3, 4, 0.4);
  }
  function sideWall(x, from, to) {
    for (const sg of [1, -1]) {
      const seg = (a, b, f) => { if (sg >= from && sg <= to) f([x, sg * a], [x, sg * b]); };
      seg(0, 6, (a, b) => mesh(a, b, 0, 3, 0.34));
      seg(6, 8, (a, b) => { mesh(a, b, 2, 3, 0.34); pane(a, b, 2, 0.24); });
      seg(8, 10, (a, b) => { mesh(a, b, 3, 4, 0.34); pane(a, b, 3, 0.24); });
    }
  }
  const quad = (x0, z0, x1, z1, c) => poly([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], c);

  function court() {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#16283c'); gr.addColorStop(0.5, '#1c3a55'); gr.addColorStop(1, '#0f2233'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    quad(-6.4, -11.4, 6.4, 11.4, 'rgba(0,0,0,.22)');
    quad(-HW, -HL, HW, HL, C.court); quad(-HW, -SERVICE, HW, SERVICE, C.court2);
    const L = (a, b, c, d) => quad(a, b, c, d, C.line), w = 0.035;
    L(-HW, SERVICE - w, HW, SERVICE + w); L(-HW, -SERVICE - w, HW, -SERVICE + w); L(-w, -SERVICE - 0.2, w, SERVICE + 0.2);
    backWall(1, 0.2); sideWall(-HW, -1, 1); sideWall(HW, -1, 1);
  }
  function net() {
    mesh([-HW, 0], [HW, 0], 0, NET, 0.5); poly([[-HW, 0, 0], [HW, 0, 0], [HW, NET, 0], [-HW, NET, 0]], 'rgba(8,16,26,.35)');
    line([-HW, NET, 0], [HW, NET, 0], 0.09, '#fff'); line([-HW, 0, 0], [-HW, 1.05, 0], 0.1, C.steel); line([HW, 0, 0], [HW, 1.05, 0], 0.1, C.steel);
  }
  const shadow = (x, z, r, a) => { const p = pr(x, 0, z), k = p.k * r; g.beginPath(); g.ellipse(p.x, p.y, k, k * 0.42, 0, 0, 7); g.fillStyle = `rgba(4,12,26,${a})`; g.fill(); };

  function limb(pts, w, col) { const q = pts.map((p) => pr(...p)); g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.lineWidth = w * q[0].k; g.strokeStyle = col; g.stroke(); }
  function player(p, t) {
    const you = p.team === 0, fwd = you ? 1 : -1, f = p.face || 1, sp = Math.hypot(p.vx, p.vz), run = Math.min(1, sp / 3);
    p.ph = (p.ph || 0) + sp * 0.055; const a = Math.sin(p.ph) * 0.34 * run, up = Math.abs(Math.cos(p.ph)) * 0.05 * run, idle = Math.sin(t * 5 + p.hx) * 0.015;
    const x = p.x, z = p.z, dx = sp > 0.3 ? p.vx / sp : 0, dz = sp > 0.3 ? p.vz / sp : 1, lean = p.vx * 0.025, hip = 0.84 + up + idle;
    const shirt = you ? C.you : C.them, dark = you ? '#c99612' : '#c2443a', skin = '#e9b48c', sk2 = '#c98f68';
    shadow(x, z, 0.5, 0.34);
    for (const s of [-1, 1]) {
      const k = a * s, lift = Math.max(0, s * Math.cos(p.ph)) * 0.2 * run, sx = x + s * 0.17;
      limb([[sx, hip, z], [sx + dx * k * 0.6 + lean, hip * 0.52 + lift * 0.7, z + dz * k * 0.6 + fwd * 0.1], [sx + dx * k, 0.07 + lift, z + dz * k]], 0.14, s * fwd > 0 ? skin : sk2);
      const c = pr(sx + dx * k, 0.06 + lift, z + dz * k + fwd * 0.05); g.beginPath(); g.ellipse(c.x, c.y, c.k * 0.13, c.k * 0.075, 0, 0, 7); g.fillStyle = '#fff'; g.fill();
    }
    limb([[x - 0.13, hip - 0.12, z], [x + 0.13, hip - 0.12, z]], 0.3, '#13233a');
    const sh = hip + 0.5, bx = x + lean * 1.5;
    limb([[x, hip + 0.03, z], [bx, sh - 0.08, z + fwd * 0.05]], 0.44, shirt);
    limb([[x - f * 0.1, hip + 0.05, z], [bx - f * 0.12, sh - 0.12, z]], 0.12, dark);
    // Racket arm: cocked back while waiting, sweeps through on the swing. Smash goes overhead.
    const s = p.swing > 0 ? 1 - p.swing / 0.32 : 0, e = p.swing > 0 ? 1 - Math.pow(1 - s, 3) : 0, over = p.kind === 'smash', low = p.kind === 'serve' || p.kind === 'lob';
    const ang = p.swing > 0 ? -1.2 + e * 2.9 : -0.55, ax = bx + f * 0.23, ry = over ? sh + 0.75 - e * 0.8 : low ? sh - 0.65 + e * 0.8 : sh - 0.28 + e * 0.12;
    const hx = ax + f * Math.cos(ang) * 0.45, hz = z + fwd * Math.sin(ang) * 0.5, rx = hx + f * Math.cos(ang) * 0.3, rz = hz + fwd * Math.sin(ang) * 0.32;
    limb([[bx - f * 0.23, sh - 0.05, z], [bx - f * 0.34, sh - 0.35, z + fwd * 0.12], [bx - f * 0.14, sh - 0.4, z + fwd * 0.32]], 0.11, sk2);
    if (p.swing > 0 && p.kind !== 'miss') { g.globalAlpha = 0.35 * (1 - s); const q = pr(rx, ry + 0.1, rz); g.beginPath(); g.ellipse(q.x, q.y, q.k * 0.6, q.k * 0.3, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.globalAlpha = 1; }
    limb([[ax, sh - 0.03, z], [(ax + hx) / 2, (sh + ry) / 2 - 0.12, (z + hz) / 2], [hx, ry, hz]], 0.115, skin);
    limb([[hx, ry, hz], [(hx + rx) / 2, ry + 0.09, (hz + rz) / 2]], 0.06, '#101a28');
    const r = pr(rx, ry + 0.2, rz); g.beginPath(); g.ellipse(r.x, r.y, r.k * 0.15, r.k * 0.18, f * 0.3, 0, 7); g.fillStyle = '#101a28'; g.fill(); g.lineWidth = r.k * 0.035; g.strokeStyle = shirt; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.5)'; for (const [i, j] of [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]]) { g.beginPath(); g.arc(r.x + i * r.k * 0.055, r.y + j * r.k * 0.065, r.k * 0.014, 0, 7); g.fill(); }
    const h = pr(bx + lean * 0.4, sh + 0.24, z + fwd * 0.05), hr = h.k * 0.165;
    g.beginPath(); g.arc(h.x, h.y, hr, 0, 7); g.fillStyle = skin; g.fill();
    g.beginPath(); if (you) g.arc(h.x, h.y, hr * 1.03, 0, 7); else g.arc(h.x, h.y, hr * 1.03, Math.PI * 1.02, Math.PI * 1.98); g.fillStyle = you ? '#3a2417' : '#20202a'; g.fill();
    g.fillStyle = shirt; g.fillRect(h.x - hr * 1.03, h.y - hr * 0.42, hr * 2.06, hr * 0.32);
    if (!you) { g.fillStyle = '#20202a'; for (const i of [-1, 1]) { g.beginPath(); g.arc(h.x + i * hr * 0.36, h.y + hr * 0.2, hr * 0.1, 0, 7); g.fill(); } }
  }

  function ball(b) {
    if (!b.live && m.s.state !== 'serve') return;
    shadow(b.x, b.z, 0.13 + Math.min(0.12, b.y * 0.03), 0.5);
    trail.forEach((q, i) => { const p = pr(q[0], q[1], q[2]); g.beginPath(); g.arc(p.x, p.y, p.k * 0.1 * (i / trail.length), 0, 7); g.fillStyle = `rgba(228,255,58,${0.3 * i / trail.length})`; g.fill(); });
    const p = pr(b.x, b.y, b.z), r = Math.max(3.4, p.k * 0.105);
    g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fillStyle = C.ball; g.fill(); g.lineWidth = r * 0.22; g.strokeStyle = '#7c9210'; g.stroke();
    g.beginPath(); g.arc(p.x - r * 0.3, p.y - r * 0.3, r * 0.28, 0, 7); g.fillStyle = '#fff'; g.fill();
  }
  // The closing ring marks the contact point and the moment to swing.
  function cue() {
    const s = m.s, pl = s.plan; if (s.state !== 'rally' || s.last !== 1 || !pl || pl.none) return;
    const left = pl.t - s.t, p = pr(pl.x, pl.y, pl.z), r0 = p.k * 0.24, on = Math.abs(left) < 0.13;
    if (left > 1.2 || left < -0.2) return;
    g.lineWidth = Math.max(2, p.k * 0.05); g.strokeStyle = on ? C.ball : 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(p.x, p.y, r0, 0, 7); g.stroke();
    g.beginPath(); g.arc(p.x, p.y, r0 + Math.max(0, left) * p.k * 1.25, 0, 7); g.globalAlpha = 0.9 - Math.max(0, left) * 0.6; g.stroke(); g.globalAlpha = 1;
  }
  function effects(dt) {
    for (let i = fx.length; i--;) {
      const e = fx[i]; e.a += dt / e.d; if (e.a >= 1) { fx.splice(i, 1); continue; }
      const q = 1 - Math.pow(1 - e.a, 3);
      if (e.k === 'ring') {
        g.strokeStyle = `rgba(${e.c},${1 - e.a})`; g.beginPath();
        for (let j = 0; j <= 28; j++) { const t = j / 28 * 6.283, u = Math.cos(t) * e.r * q, v = Math.sin(t) * e.r * q; const p = e.ax === 'x' ? pr(e.x, Math.max(0, e.y + v), e.z + u) : e.ax === 'z' ? pr(e.x + u, Math.max(0, e.y + v), e.z) : pr(e.x + u, 0, e.z + v); j ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); g.lineWidth = Math.max(1, p.k * 0.06 * (1 - e.a)); }
        g.stroke();
      } else {
        const p = pr(e.x, e.y + q * 0.9, e.z); g.font = `800 ${Math.max(15, Math.min(30, p.k * 0.42))}px system-ui,sans-serif`; g.textAlign = 'center'; g.globalAlpha = Math.min(1, (1 - e.a) * 3); g.lineWidth = 5; g.strokeStyle = '#0b1826'; g.strokeText(e.s, p.x, p.y); g.fillStyle = e.c; g.fillText(e.s, p.x, p.y); g.globalAlpha = 1;
      }
    }
  }
  const ring = (e, r, c, ax, d = 0.45) => fx.push({ k: 'ring', x: e.x, y: e.y, z: e.z, r, c, ax, d, a: 0 });
  const word = (e, s, c) => fx.push({ k: 'word', x: Math.max(-3.4, Math.min(3.4, e.x)), y: Math.min(e.y, 2) + 0.5, z: e.z, s, c, d: 0.9, a: 0 });

  const NAME = ['0', '15', '30', '40'];
  const WHY = { net: 'Into the net', out: 'Out', 'wall first': 'Hit the wall before the floor', 'double bounce': 'Two bounces', 'off the glass': 'Won off the glass', 'off the mesh': 'Won off the mesh', 'out of the cage': 'Smashed out of the cage', fault: 'Double fault', 'serve on mesh': 'Double fault', 'returned itself': 'It came back over' };
  function hud() {
    const s = m.s, gp = s.pts[0] === 3 && s.pts[1] === 3 && s.winner < 0;
    $('a').textContent = s.winner === 0 ? 'Game' : NAME[Math.min(3, s.pts[0])]; $('b').textContent = s.winner === 1 ? 'Game' : NAME[Math.min(3, s.pts[1])];
    $('sa').className = s.server === 0 ? 'dot on' : 'dot'; $('sb').className = s.server === 1 ? 'dot on' : 'dot';
    $('gp').hidden = !gp; $('serve').hidden = !(started && s.state === 'serve' && s.server === 0);
  }
  function say(t, sub, cls) { const e = $('msg'); e.innerHTML = ''; const b = document.createElement('b'); b.textContent = t; const i = document.createElement('span'); i.textContent = sub; e.append(b, i); e.className = 'show ' + cls; clearTimeout(say.t); say.t = setTimeout(() => { e.className = ''; }, 1350); }
  function events() {
    for (const e of m.s.events.splice(0)) {
      if (e.type === 'hit') { ring(e, 0.55, '255,255,255', 'z', 0.25); if (e.team === 0) { if (e.kind === 'glass') word(e, 'Off the glass!', '#bfe9ff'); if (e.kind === 'smash') { word(e, 'Smash!', C.ball); shake = 7; slow = 0.06; } } }
      if (e.type === 'ground') ring(e, 0.4, '228,255,58', '', 0.35);
      if (e.type === 'glass') ring(e, 1.1, '205,238,255', e.ax, 0.5);
      if (e.type === 'mesh') { ring(e, 0.6, '255,170,80', e.ax, 0.35); word(e, 'Mesh', '#ffb35c'); shake = 3; }
      if (e.type === 'fault') say('Fault', 'Second serve', 'them');
      if (e.type === 'point') say(e.team ? 'Their point' : 'Your point', WHY[e.why] || '', e.team ? 'them' : 'you');
      if (e.type === 'over') { $('rt').textContent = e.team ? 'They take the game' : 'You take the game'; $('rs').textContent = `Longest rally: ${m.s.best} shots`; $('end').hidden = false; }
      hud();
    }
  }
  function newGame() { const srv = started ? 1 - m.s.server : 0; m = window.Padel.create(); if (srv) { m.s.server = 1; m.restart(); } window.__m = m; trail.length = 0; $('start').hidden = true; $('end').hidden = true; started = true; hud(); }
  const swing = (lob) => { if (started && m.s.state !== 'over') { m.swing(lob); hud(); } };

  addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; e.preventDefault(); if (!started) return newGame(); swing(e.button === 2); });
  for (const [id, f] of [['go', newGame], ['again', newGame]]) $(id).addEventListener('click', f);
  $('lob').addEventListener('pointerdown', (e) => { e.preventDefault(); swing(true); });
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => {
    if (e.repeat) return; const lob = e.key === 'Shift' || e.key === 'ArrowUp';
    if (e.code === 'Space' || lob) { e.preventDefault(); if (!started || m.s.state === 'over') { if (!lob) newGame(); return; } swing(lob); }
  });
  addEventListener('resize', resize); resize(); m = window.Padel.create(); window.__m = m; hud();

  let last = performance.now(), acc = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (slow > 0) slow -= dt; else if (!document.hidden) acc += dt * (started ? 0.86 : 0);
    let n = 0; while (acc >= m.STEP) { m.update(); acc -= m.STEP; if (++n % 2 === 0) { const b = m.s.ball; trail.push([b.x, b.y, b.z]); if (trail.length > 16) trail.shift(); } }
    if (m.s.state === 'serve') trail.length = 0;
    events();
    g.setTransform(D, 0, 0, D, 0, 0);
    if (shake > 0.2) { g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.86; }
    g.lineCap = g.lineJoin = 'round'; court();
    const s = m.s, items = s.players.map((p) => [p.z, () => player(p, now / 1000)]); items.push([s.ball.z, () => ball(s.ball)], [0, net]);
    items.sort((a, b) => b[0] - a[0]).forEach((i) => i[1]()); cue();
    g.save(); g.globalAlpha = 0.5; backWall(-1, 0.07); g.restore(); effects(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
