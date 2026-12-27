// Padel rules and physics. Metres and seconds, no rendering, no DOM.
// x: -5..5 across, z: -10..10 along (net at 0, you are z<0), y: up.
(function (root) {
  const G = 9.81, STEP = 1 / 120, HW = 5, HL = 10, NET = 0.9, SERVICE = 6.95, R = 0.033;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

  // What the enclosure is made of at a given spot. Back: 3 m glass + 1 m mesh.
  // Sides: glass steps down 3 m then 2 m near the corners, mesh everywhere else.
  function wallAt(side, z, y) {
    const d = HL - Math.abs(z);
    if (side === 'back') return y < 3 ? 'glass' : y < 4 ? 'mesh' : null;
    if (d < 2) return y < 3 ? 'glass' : y < 4 ? 'mesh' : null;
    if (d < 4) return y < 2 ? 'glass' : y < 3 ? 'mesh' : null;
    return y < 3 ? 'mesh' : null;
  }

  function create(rand = Math.random, level = 1) {
    const mk = (team, x, z) => ({ team, x, z, hx: x, hz: z, vx: 0, vz: 0, swing: 0, kind: '', face: 1 });
    const s = {
      t: 0, state: 'serve', wait: 0, server: 0, serveNo: 1, court: 1,
      pts: [0, 0], rally: 0, best: 0, winner: -1,
      ball: { x: 0, y: 1, z: -8, vx: 0, vy: 0, vz: 0, live: false },
      last: 0, bounced: 0, serving: false, wallAfter: '', press: null, plan: null, aim: 0,
      players: [mk(0, -2.4, -7), mk(0, 2.4, -7), mk(1, -2.4, 7), mk(1, 2.4, 7)],
      events: [],
    };
    const emit = (type, o = {}) => s.events.push({ type, x: s.ball.x, y: s.ball.y, z: s.ball.z, ...o });
    const own = (team) => (team === 0 ? -1 : 1);

    function startPoint() {
      s.state = 'serve'; s.wait = s.server === 1 ? 1.1 : 0; s.rally = 0; s.bounced = 0; s.plan = null; s.press = null;
      const sg = own(s.server), total = s.pts[0] + s.pts[1];
      s.court = total % 2 === 0 ? 1 : -1;                       // first point from the right-hand side
      const sx = -sg * s.court * 2.2;
      s.players.forEach((p) => {
        const g = own(p.team), first = s.players.indexOf(p) % 2 === 0;
        if (p.team === s.server) {
          const serves = first === (sx < 0);
          p.serves = serves; p.hx = serves ? sx : -sx; p.hz = g * (serves ? 7.5 : 3);
        } else { p.serves = false; p.hx = first ? -2.4 : 2.4; p.hz = g * 7.4; }
      });
      const b = s.ball; b.live = false; b.vx = b.vy = b.vz = 0; b.x = sx + 0.35; b.z = sg * 7.3; b.y = 0.9;
    }

    // Fly from here to a landing spot in T seconds; add time until it clears the net.
    function launch(tx, tz, T, netMargin = 0.35) {
      const b = s.ball;
      for (let i = 0; i < 40; i++) {
        b.vx = (tx - b.x) / T; b.vz = (tz - b.z) / T; b.vy = (R - b.y + 0.5 * G * T * T) / T;
        const tn = -b.z / b.vz;
        if (tn <= 0 || b.y + b.vy * tn - 0.5 * G * tn * tn > NET + netMargin) return;
        T += 0.04;
      }
    }

    function hit(p, kind, tx, tz, T, margin) {
      launch(tx, tz, T, margin);
      s.last = p.team; s.bounced = 0; s.wallAfter = ''; s.plan = null; s.ball.live = true;
      p.swing = 0.32; p.kind = kind; s.rally++;
      emit('hit', { team: p.team, kind });
    }

    function serve() {
      const p = s.players.find((q) => q.serves), g = own(p.team);
      const tx = -Math.sign(p.hx) * (1.2 + rand() * 2.6), miss = p.team === 1 && rand() < 0.08 && s.serveNo === 1;
      s.serving = true; s.state = 'rally';
      hit(p, 'serve', tx, -g * (miss ? 7.6 : 4.6 + rand() * 1.7), 0.92, 0.25);
      s.rally = 0;
      p.hz = g * 3.2;                                            // serve and take the net
    }

    function point(team, why) {
      if (s.state !== 'rally') return;
      if (s.serving && team !== s.last && s.serveNo === 1 && s.rally === 0) {
        s.serveNo = 2; s.state = 'dead'; s.wait = 1.2; s.redo = true; emit('fault', { why }); return;
      }
      s.serveNo = 1; s.redo = false; s.pts[team]++; s.best = Math.max(s.best, s.rally); s.state = 'dead'; s.wait = 1.7;
      const won = s.pts[team] >= 4;                              // golden point: 40-40, next one takes it
      if (won) { s.winner = team; s.wait = 1.6; }
      emit('point', { team, why, rally: s.rally, won });
    }

    function stepBall(b, h, onGround, onWall, onNet, onOut) {
      const pz = b.z;
      b.vy -= G * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
      if (pz * b.z <= 0 && pz !== b.z && b.y < NET && Math.abs(b.x) < HW) {
        b.z = Math.sign(pz || 1) * 0.04; b.vz *= -0.12; b.vx *= 0.3; onNet();
      }
      if (b.y < R && b.vy < 0) { b.y = R; b.vy *= -0.74; b.vx *= 0.86; b.vz *= 0.86; onGround(); }
      for (const ax of ['x', 'z']) {
        const lim = (ax === 'x' ? HW : HL) - R, v = ax === 'x' ? 'vx' : 'vz';
        if (Math.abs(b[ax]) > lim && b[ax] * b[v] > 0) {
          const m = wallAt(ax === 'x' ? 'side' : 'back', b.z, b.y);
          if (!m) { onOut(); return; }
          b[ax] = Math.sign(b[ax]) * lim;
          onWall(m, ax);
        }
      }
    }
    // Glass gives a clean, readable rebound. Mesh kills the pace and kicks at random.
    function bounceWall(b, m, ax, wild) {
      const v = ax === 'x' ? 'vx' : 'vz', o = ax === 'x' ? 'vz' : 'vx';
      if (m === 'glass') { b[v] *= -0.78; b[o] *= 0.95; b.vy *= 0.96; }
      else { b[v] *= -0.3; b[o] = b[o] * 0.55 + wild() * 1.9; b.vy = b.vy * 0.5 + wild() * 1.3; }
    }

    // Look ahead: where can this team meet the ball, before or after the glass?
    function makePlan(team) {
      const b = { ...s.ball }, g = own(team), list = [];
      let n = s.bounced, wall = '', done = false;
      for (let t = 0; t < 3.4 && !done; t += STEP) {
        stepBall(b, STEP, () => { if (b.z * g > 0 || n) n++; if (n > 1) done = true; },
          (m, ax) => { if (!n) done = true; else { wall = m; bounceWall(b, m, ax, () => 0); } }, () => { done = true; }, () => { done = true; });
        if (done) break;
        if (b.z * g < 0.5) continue;
        if (!n && (s.serving || Math.abs(b.z) > 4.5)) continue;  // volley only near the net, never a serve
        const front = Math.abs(b.z) < 4.5; if (b.y < 0.35 || b.y > (front ? 2.7 : 1.7)) continue;
        for (let i = 0; i < 2; i++) {
          const p = s.players[team * 2 + i];
          const need = Math.max(0, dist(p.x, p.z, b.x, b.z) - 0.8) / (team ? 3.9 + level * 0.3 : 5.6);
          const home = (b.x < 0) === (i === 0) ? 0 : 0.35;
          const late = need + home - t;
          const comfort = (front && b.y > 1.9 ? 0.05 : Math.abs(b.y - 1) * 0.5) + (Math.abs(b.z) > 9.2 ? 0.5 : 0) + (n ? 0 : 0.15);
          list.push({ i, t: s.t + t, x: b.x, y: b.y, z: b.z, wall, n, cost: Math.max(0, late + 0.08) * 8 + comfort + t * 0.12 });
        }
      }
      list.sort((a, c) => a.cost - c.cost);
      const best = list[0];
      return best ? { team, ...best, who: s.players[team * 2 + best.i], err: rand() } : { team, none: true };
    }

    // One button: when you swing decides where it goes. Early pulls it across, late sends it down the line.
    function playerSwing(lob) {
      if (s.state === 'serve' && s.server === 0) { serve(); return; }
      if (s.state === 'rally' && s.last === 1) s.press = { until: s.t + 0.2, lob };
    }

    function tryHit(team, lob, timing) {
      const b = s.ball, g = own(team);
      if (b.z * g < 0.15 || (s.serving && !s.bounced)) return false;
      const near = s.players.slice(team * 2, team * 2 + 2).map((p) => [dist(p.x, p.z, b.x, b.z), p]).sort((a, c) => a[0] - c[0])[0];
      if (near[0] > 1.75 || b.y > 3) return false;
      const p = near[1], netMan = Math.abs(b.z) < 4.6, high = b.y > 1.75;
      const foes = s.players.slice((1 - team) * 2, (1 - team) * 2 + 2), atNet = foes.every((f) => Math.abs(f.z) < 5);
      const glass = s.wallAfter === 'glass';
      let kind, tx, tz, T, m = 0.3;
      if (lob) { kind = 'lob'; tx = timing * 2.6 + (rand() - 0.5); tz = 8.1 + rand() * 0.9; T = 1.75; m = 1.6; if (team && rand() < 0.4) { tz = 3.8 + rand() * 1.4; T = 1.5; } }
      else if (high && netMan) { kind = 'smash'; tx = timing * 3.4; tz = 5.5 + rand() * 1.5; T = 0.42; m = 0.1; }
      else if (!s.bounced) { kind = 'volley'; tx = timing * 3.6; tz = 6.6 + rand() * 1.6; T = 0.72; m = 0.15; }
      else { kind = glass ? 'glass' : 'drive'; tx = timing * 3.8; tz = (atNet ? 5.2 : 7.2) + rand() * 1.4; T = 0.95; m = 0.22; }
      const stretch = clamp((near[0] - 1.2) / 0.55, 0, 1);       // reaching costs control
      tx = clamp(tx + (rand() - 0.5) * stretch * 3, -4.5, 4.5); tz += (rand() - 0.5) * stretch * 3;
      s.serving = false;
      hit(p, kind, tx, -g * tz, T, m);
      const go = kind === 'lob' || kind === 'smash' || kind === 'volley' ? 3.1 : Math.abs(p.hz) < 5 ? 3.4 : 6.9;
      s.players.slice(team * 2, team * 2 + 2).forEach((q, i) => { q.hx = i ? 2.4 : -2.4; q.hz = g * go; });
      if (kind === 'lob') foes.forEach((q) => { q.hz = -g * 7.2; });
      return true;
    }

    function aiSwing(pl) {
      const foes = s.players.slice(0, 2), atNet = foes.every((f) => Math.abs(f.z) < 5);
      const slip = 0.07 + Math.min(0.25, s.rally * 0.012) - level * 0.01;
      const lob = pl.y < 1.75 && rand() < (atNet ? 0.42 : 0.1);
      const gap = foes[0].x + foes[1].x > 0 ? -1 : 1;
      if (!tryHit(1, lob, clamp(gap * 0.4 + (rand() - 0.5) * 1.5, -1, 1))) return;
      if (rand() < slip) {                                       // honest mistakes: into the net or long
        const b = s.ball; if (rand() < 0.5) { b.vy *= 0.35; } else { b.vz *= 1.55; b.vy *= 1.1; }
      }
    }

    function update() {
      const h = STEP, b = s.ball; s.t += h;
      if (s.state === 'over') return;
      if (s.state === 'serve') { if (s.server === 1 && (s.wait -= h) <= 0) serve(); }
      if (s.state === 'dead' && (s.wait -= h) <= 0) {
        if (s.winner >= 0) { s.state = 'over'; emit('over', { team: s.winner }); } else startPoint();
      }
      const team = 1 - s.last, chase = s.state === 'rally' && b.live;
      if (chase && !s.plan) s.plan = makePlan(team);
      for (const p of s.players) {
        let tx = p.hx, tz = p.hz; const pl = s.plan;
        if (chase && pl && pl.who === p) {
          const side = pl.x > p.x ? 1 : -1; tx = pl.x - side * 0.6; tz = pl.z + own(p.team) * 0.25; p.face = side;
        } else if (chase && p.team === team) tx = p.hx * 0.8 + clamp(b.x, -3, 3) * 0.2;
        tx = clamp(tx, -4.6, 4.6); tz = own(p.team) * clamp(Math.abs(tz), 1.2, 9.6);
        const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz), sp = Math.min(p.team ? 3.9 + level * 0.3 : 5.6, d * 7);
        const wx = d > 0.02 ? dx / d * sp : 0, wz = d > 0.02 ? dz / d * sp : 0, k = Math.min(1, h * 12);
        p.vx += (wx - p.vx) * k; p.vz += (wz - p.vz) * k; p.x += p.vx * h; p.z += p.vz * h;
        p.swing = Math.max(0, p.swing - h);
      }
      if (s.state === 'serve') { const p = s.players.find((q) => q.serves); b.x = p.x + 0.35; b.z = p.z - own(p.team) * 0.2; b.y = 0.5 + Math.abs(Math.sin(s.t * 5)) * 0.45; return; }
      if (!b.live) return;
      if (s.state === 'rally') {
        const pl = s.plan;
        if (s.last === 1 && s.press) {
          if (s.t > s.press.until) { const p = pl && pl.who; if (p) { p.swing = 0.32; p.kind = 'miss'; } s.press = null; emit('miss'); }
          else {
            const lead = pl && !pl.none ? s.t - pl.t : 0;
            const side = pl && pl.who ? (pl.x > pl.who.x ? 1 : -1) : 1;
            if (tryHit(0, s.press.lob, clamp(side * lead / 0.2, -1, 1))) s.press = null;
          }
        }
        if (s.last === 0 && pl && !pl.none && s.t >= pl.t - 0.01 && pl.team === 1 && dist(pl.who.x, pl.who.z, b.x, b.z) < 1.7) aiSwing(pl);
      }
      stepBall(b, h, () => {
        const mine = b.z * own(s.last) > 0; emit('ground');
        if (s.state !== 'rally') return;
        if (mine) return point(1 - s.last, s.bounced ? 'returned itself' : 'net');
        if (++s.bounced === 1) {
          const srv = s.players.find((q) => q.serves);
          if (s.serving && (Math.abs(b.z) > SERVICE || b.x * srv.hx > 0)) return point(1 - s.last, 'fault');
        } else point(s.last, s.wallAfter ? 'off the ' + s.wallAfter : 'double bounce');
      }, (m, ax) => {
        const mine = b.z * own(s.last) > 0;
        bounceWall(b, m, ax, () => rand() * 2 - 1); emit(m, { ax });
        if (s.state !== 'rally') return;
        if (!s.bounced && !mine) return point(1 - s.last, 'wall first');
        if (s.serving && m === 'mesh') return point(1 - s.last, 'serve on mesh');
        s.wallAfter = m;
        if (m === 'mesh') s.plan = null;                         // the kick is unreadable: everyone re-reads it
      }, () => { emit('net'); }, () => {
        b.live = false; emit('out');
        point(s.bounced ? s.last : 1 - s.last, s.bounced ? 'out of the cage' : 'out');
      });
      if (s.state === 'dead') { b.vx *= 0.995; b.vz *= 0.995; }
    }
    startPoint();
    return { s, update, swing: playerSwing, restart: startPoint, STEP };
  }
  const api = { create, wallAt, HW, HL, NET, SERVICE };
  if (typeof module !== 'undefined') module.exports = api; else root.Padel = api;
})(typeof window === 'undefined' ? globalThis : window);
