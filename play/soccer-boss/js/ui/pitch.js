// 엔진의 직전 두 표본 사이에서 공과 선수 위치를 함께 보간한다.
import { last } from '../sim/player.js';
const img = n => { if (typeof Image==='undefined') return null; const i = new Image(); i.src = 'assets/' + n; return i; };
const field = img('pitch.webp'), men = img('runner.webp');
export function kits(clubs) {
  const a = clubs[0].a;
  const rgb = c => [1,3,5].map(i => parseInt(c.slice(i,i+2),16));
  const dist = c => rgb(c).reduce((n,v,i) => n + (rgb(a)[i] - v) ** 2, 0);
  return [a, dist(clubs[1].a) > 17000 ? clubs[1].a : [clubs[1].b,'#ffffff','#15182d'].sort((x,y) => dist(y)-dist(x))[0]];
}
function facing(q,b,dir) {
  if (q.vx*q.vx+q.vy*q.vy>.25) return Math.atan2(q.vy,q.vx);
  if (b.own===q || q.x===b.x && q.y===b.y) return dir>0 ? 0 : Math.PI;
  return Math.atan2(b.y-q.y,b.x-q.x);
}
export function sample(M, goal) {
  const b = goal ? M.goalAt : M.b;
  // 부심은 각자 맡은 진영의 끝에서 두 번째 수비수와 공 중 골라인에 가까운 쪽을 따른다.
  const assistants=M.T.map(t=>{
    const dir=M.dir[t.s], positions=M.on(t.s).map(q=>q.x).sort((x,y)=>dir*(x-y));
    const line=positions[1] == null ? positions[0] : positions[1];
    return dir>0 ? Math.min(52.5,b.x,line) : Math.max(52.5,b.x,line);
  }).sort((x,y)=>x-y);
  // 소유 중인 공만 발끝에 놓는다. 패스가 시작되면 엔진의 공 위치를 쓴다.
  const owner=M.b.own;
  const direction=owner ? facing(owner,b,M.dir[owner.tm]) : 0;
  const x=owner ? owner.x+2.25*Math.cos(direction) : b.x;
  const y=owner ? owner.y+2.25*Math.sin(direction) : b.y;
  return { t:M.t, h:M.half, x, y, z:b.z, owner, rx:M.ref.x, ry:M.ref.y, assistants,
    players:M.all().map(q=>{
      const angle=facing(q,b,M.dir[q.tm]);
      return {q, x:q.x, y:q.y, off:q.off, keeper:!q.slot[0], angle};
    }) };
}
const bound = (v,min,max) => Math.max(min,Math.min(max,v));
// 세로 경기장: 엔진의 길이 방향(x)이 아래에서 위로, 너비 방향(y)이 왼쪽에서 오른쪽으로 간다. 그림 크기 1024×1536 안의 경기선에 맞춘다.
const LX0 = 34, LX1 = 988, LY0 = 70, LY1 = 1464;
const PW = 1024, PH = 1536, X = y => LX0 + y * (LX1 - LX0) / 68, Y = x => LY1 - x * (LY1 - LY0) / 105;
// 선수 그림(assets/runner.webp): 가로 12칸(달리기 8·서기 1·차기 3) × 8방향 × 모습 4. 자홍 유니폼을 구단 색으로 바꿔 한 번만 굽는다.
const C = 128, sheets = {};
function sheet(color, look) {
  const k = color + look; if (sheets[k]) return sheets[k];
  if (!men.naturalWidth) return null;
  const o = document.createElement('canvas'); o.width = 12 * C; o.height = 8 * C;
  const g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(men, 0, -look * 8 * C);
  const d = g.getImageData(0, 0, o.width, o.height), a = d.data, t = [1,3,5].map(i => parseInt(color.slice(i,i+2),16));
  for (let i = 0; i < a.length; i += 4) { const m = Math.min(a[i],a[i+2]), w = m - a[i+1]; if (w > 24) { const f = m / 255, n = 1 - w / Math.max(1,m); for (let j = 0; j < 3; j++) a[i+j] = Math.min(255,t[j] * f * (1-n) + a[i+1] * n + 10 * f); } }
  g.putImageData(d, 0, 0); return sheets[k] = o;
}
const lookOf = p => p.f === 'black' ? 1 + p.fi % 2 * 2 : p.f === 'north' ? p.fi % 3 ? 2 : 0 : p.f === 'south' ? p.fi % 4 ? 0 : 1 : 0;
const pose = new WeakMap();
// soft = 빨리 감는 중: 자리를 순간이동시키지 않고 뛰어서 따라가게 한다
export function paint(canvas, colors, a, b, k, zoom, soft) {
  if (!canvas || !b) return;
  if (!a || a.h !== b.h) a = b;
  const c = canvas.getContext('2d'), w = canvas.offsetWidth, h = canvas.offsetHeight, now = performance.now();
  if (!w || !h) return;
  const ratio = Math.min(2.5, window.devicePixelRatio || 1), cw = Math.round(w*ratio), ch = Math.round(h*ratio);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  if (!field.naturalWidth || !men.naturalWidth) { field.onload = men.onload = () => { if (canvas.isConnected) paint(canvas,colors,a,b,k,zoom); }; return; }
  const st = pose.get(canvas) || { at: now, ball: null }; pose.set(canvas, st);
  const dt = Math.min(.1,(now - st.at) / 1000); st.at = now;
  const mix = (x,y) => x + (y-x)*k, far = Math.abs(a.x-b.x) > 10 || Math.abs(a.y-b.y) > 10;
  let bx = X(far ? b.y : mix(a.y,b.y)), by = Y(far ? b.x : mix(a.x,b.x));
  if (soft && st.ball) { const e = 1 - Math.exp(-dt * 4); bx = st.ball[0] + (bx - st.ball[0]) * e; by = st.ball[1] + (by - st.ball[1]) * e; }
  st.ball = [bx,by];
  const want = zoom ? 1.45 : 1; st.zoom = st.zoom ? st.zoom + (want - st.zoom) * (1 - Math.exp(-dt * 3)) : want; if (Math.abs(want - st.zoom) < .002) st.zoom = want;
  const scale = st.zoom, sx = cw / PW, sy = Math.min(ch / PH, sx * 1.16), vw = PW / scale, vh = ch / sy / scale;
  // 카메라는 공보다 한 박자 늦게 따라간다(긴 패스에 화면이 튀지 않게)
  if (!st.cam) st.cam = [bx,by]; else { const e = 1 - Math.exp(-dt * 2.6); st.cam = [st.cam[0] + (bx-st.cam[0]) * e, st.cam[1] + (by-st.cam[1]) * e]; }
  const cx = bound(st.cam[0],vw/2,PW-vw/2), cy = vh >= PH ? PH/2 : bound(st.cam[1],vh/2,PH-vh/2);
  c.setTransform(1,0,0,1,0,0); c.fillStyle = '#17582f'; c.fillRect(0,0,cw,ch); // shape-ok: 경기장 밖 잔디 바탕
  const T = (x,y) => [cw/2 + (x-cx)*sx*scale, ch/2 + (y-cy)*sy*scale], q0 = T(0,0), q1 = T(PW,PH);
  c.imageSmoothingQuality = 'high'; c.drawImage(field,q0[0],q0[1],q1[0]-q0[0],q1[1]-q0[1]);
  const S = 132 * sx * (1 + (scale - 1) * .72), list = [];
  const add = (key,x,y,ang,color,look,own,name) => {
    let o = pose.get(key); if (!o) { o = { x, y, ph: Math.random()*8, dir: 0, kick: 0 }; pose.set(key,o); }
    let nx = x, ny = y; if (soft) { const dx = x-o.x, dy = y-o.y, d = Math.hypot(dx,dy), m = Math.min(d,Math.max(150,d*2.2)*dt); if (d > 0) { nx = o.x + dx/d*m; ny = o.y + dy/d*m; } }
    const dx = nx-o.x, dy = ny-o.y, d = Math.hypot(dx,dy), v = dt > 0 ? d/dt : 0; o.x = nx; o.y = ny; if (d < 90) o.ph = (o.ph + d/11) % 8;
    const g = d > .2 && v > 22 ? Math.atan2(dx,dy) : soft ? null : Math.atan2(Math.sin(ang),-Math.cos(ang)); if (g != null) o.dir = (Math.round(g/(Math.PI/4))+8) % 8;
    if (o.own && !own && !soft) o.kick = now + 260; o.own = own; o.run = o.run*.7 + (v > 14 ? .3 : 0) || 0;
    list.push({ o, color, look, own, name, col: o.kick > now ? 9 + Math.min(2,Math.floor((260-(o.kick-now))/87)) : o.run > .35 ? Math.floor(o.ph) : 8 });
  };
  for (let i=0; i<b.players.length; i++) { const p=b.players[i], v=a.players[i] || p, q=p.q; if (!p.off) add(q,X(mix(v.y,p.y)),Y(mix(v.x,p.x)),p.angle,p.keeper ? (q.tm ? '#e88fc0' : '#f0c63a') : colors[q.tm],lookOf(q.p),q===b.owner,last(q.p)); }
  add(canvas.ref || (canvas.ref = {}),X(mix(a.ry,b.ry)),Y(mix(a.rx,b.rx)),0,'#2b2b2b',0,false,'');
  list.sort((m,n) => m.o.y - n.o.y);
  const blob = (x,y,r) => { c.beginPath(); c.ellipse(x,y,r,r*.5,0,0,2*Math.PI); c.fillStyle='rgba(8,34,18,.42)'; c.fill(); }; // shape-ok: 발밑 그림자
  for (const m of list) { const [x,y] = T(m.o.x,m.o.y); blob(x,y+S*.02,S*.2); } // shape-ok: 선수 발밑 접지 그림자
  const height = soft ? 0 : mix(a.z,b.z), [ux,uy] = T(bx,by), R = S*.075*(1+height*.05), drawBall = () => {
    blob(ux,uy+R*.6,R*1.1); const y = uy - height*S*.13; // shape-ok: 공 아래 접지 그림자
    c.beginPath(); c.arc(ux,y,R,0,2*Math.PI); c.fillStyle='#fffaee'; c.fill(); c.lineWidth=Math.max(1,R*.34); c.strokeStyle='#1d1a16'; c.stroke(); // shape-ok: 공
    c.save(); c.translate(ux,y); c.rotate((bx+by)/26); for (let i=0;i<3;i++) { c.rotate(2*Math.PI/3); c.beginPath(); c.arc(R*.55,0,R*.24,0,2*Math.PI); c.fillStyle='#1d1a16'; c.fill(); } c.restore(); // shape-ok: 공이 구르는 무늬
  };
  let done = false;
  for (const m of list) {
    if (!done && m.o.y > by) { drawBall(); done = true; }
    const g = sheet(m.color,m.look), [x,y] = T(m.o.x,m.o.y); if (g) c.drawImage(g,m.col*C,m.o.dir*C,C,C,x-S/2,y-S*.82,S,S);
  }
  if (!done) drawBall();
  // 이름: 공 가진 선수는 이름표로 크게, 가까이 볼 때는 공 주변 세 명도 작게 붙인다. 이름끼리 겹치거나 공 가진 선수와 포개진 선수는 뺀다
  if (soft) return; const own = list.find(m => m.own), boxes = [];
  const tag = (m,f,plate) => {
    const [x,y] = T(m.o.x,m.o.y); c.font = '700 ' + f + 'px PT,sans-serif'; const hw = c.measureText(m.name).width/2 + f*.42, tx = bound(x,hw,cw-hw), ty = plate ? Math.max(f*.8,y-S*.98) : y + S*.2, bx0 = [tx-hw,ty-f*.72,tx+hw,ty+f*.72];
    if (x < 0 || x > cw || y < 0 || ty > ch-f || boxes.some(o => o[0] < bx0[2] && o[2] > bx0[0] && o[1] < bx0[3] && o[3] > bx0[1])) return; boxes.push(bx0);
    c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round';
    if (plate) { c.beginPath(); c.roundRect(bx0[0],bx0[1],hw*2,f*1.44,f*.3); c.fillStyle='#fffaee'; c.fill(); c.lineWidth=f*.13; c.strokeStyle='#1d1a16'; c.stroke(); c.fillStyle='#1d1a16'; c.fillText(m.name,tx,ty+f*.04); } // shape-ok: 이름표 바탕(글자 길이만큼 늘어난다)
    else { c.lineWidth=f*.28; c.strokeStyle='rgba(20,30,20,.85)'; c.fillStyle='#fffaee'; c.strokeText(m.name,tx,ty); c.fillText(m.name,tx,ty); }
  };
  if (own) tag(own,Math.round(16*ratio),true);
  if (scale > 1.2) list.filter(m => m.name && m !== own && !(own && Math.hypot(...T(m.o.x,m.o.y).map((v,i) => v - T(own.o.x,own.o.y)[i])) < S*.6)).sort((m,n) => Math.hypot(m.o.x-bx,m.o.y-by) - Math.hypot(n.o.x-bx,n.o.y-by)).slice(0,3).forEach(m => tag(m,Math.round(12.5*ratio),false));
}
