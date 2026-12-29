// 엔진의 직전 두 표본 사이에서 공과 선수 위치를 함께 보간한다.
import { last } from '../sim/player.js';
import { ink } from './core.js';
const stadium = typeof Image==='undefined' ? null : new Image();
if (stadium) stadium.src = 'assets/stadium.webp';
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
const X = v => 262 + v * 674 / 105, Y = v => 16 + v * 441 / 68;
export function paint(canvas, colors, a, b, k, zoom) {
  if (!canvas || !b) return;
  if (!a || a.h !== b.h) a = b;
  const c = canvas.getContext('2d'), w = canvas.offsetWidth, h = canvas.offsetHeight;
  if (!w || !h) return;
  const ratio = Math.min(2, Math.max(1200/w, window.devicePixelRatio || 1));
  if (canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
    canvas.width = Math.round(w*ratio); canvas.height = Math.round(h*ratio);
  }
  const mix = (x,y) => x + (y-x)*k;
  const x = X(Math.abs(a.x-b.x)>10 ? b.x : mix(a.x,b.x)), y = Y(Math.abs(a.y-b.y)>10 ? b.y : mix(a.y,b.y));
  const scale = zoom ? 1.52 : 1, cw = canvas.width, ch = canvas.height;
  const cx = zoom ? bound(x,600/scale,1200-600/scale) : 600;
  const cy = zoom ? bound(y,237/scale,474-237/scale) : 237;
  // 확대 시에도 경기선과 표본의 기준점을 일치시킨다.
  const sx = Math.min(cw/980,ch/474), sy = ch/474;
  c.setTransform(sx*scale,0,0,sy*scale,cw/2-cx*sx*scale,ch/2-cy*sy*scale);
  if (!stadium.naturalWidth) {
    stadium.onload = () => { if (canvas.isConnected) paint(canvas,colors,a,b,k,zoom); };
    return;
  }
  c.drawImage(stadium,0,0,1200,474);
  function disc(px,py,r,color,edge) { // shape-ok: 경기장 위 등번호 말과 공
    c.beginPath(); c.arc(px,py,r,0,2*Math.PI); c.fillStyle = color; c.fill(); // shape-ok: 선수와 심판, 공의 위치
    if (edge) { c.lineWidth = 1.5; c.strokeStyle = edge; c.stroke(); }
  }
  function shadow(px,py,r) { // shape-ok: 경기장 위 등번호 말과 공
    c.beginPath(); c.ellipse(px+2,py+4,r,r*.62,0,0,2*Math.PI); c.fillStyle='rgba(0,0,0,.38)'; c.fill(); // shape-ok: 지면 그림자
  }
  c.textAlign='center'; c.textBaseline='middle';
  function official(px,py,letter) {
    shadow(px,py,10); disc(px,py,10,'#69ff39','#12220d'); // shape-ok: 심판의 실시간 위치
    c.font='700 14px PT,sans-serif'; c.fillStyle='#071507'; c.fillText(letter,px,py+1);
  }
  official(X(mix(a.rx,b.rx)),Y(mix(a.ry,b.ry)),'R');
  official(X(mix(a.assistants[0],b.assistants[0])),12,'A');
  official(X(mix(a.assistants[1],b.assistants[1])),462,'A');
  let label;
  const positions=[];
  for (let i=0; i<b.players.length; i++) {
    const p=b.players[i], prev=a.players[i], q=p.q;
    if (p.off) continue;
    const px=X(mix(prev.x,p.x)), py=Y(mix(prev.y,p.y));
    const color=p.keeper ? (q.tm ? '#ff78bf' : '#ffe050') : colors[q.tm];
    const delta=p.angle-prev.angle;
    c.save(); c.translate(px,py); c.rotate(prev.angle+k*Math.atan2(Math.sin(delta),Math.cos(delta)));
    c.fillStyle='#101318';
    c.beginPath(); c.moveTo(10,-4.4); c.lineTo(18,0); c.lineTo(10,4.4); c.fill(); // shape-ok: 선수의 진행 방향
    c.restore();
    shadow(px,py,11); // shape-ok: 경기장 위 등번호 말과 공
    disc(px,py,11.6,color,'#111821'); // shape-ok: 경기장 위 등번호 말과 공
    c.font='700 15px PT,sans-serif'; c.fillStyle=ink(color);
    c.fillText(q.p.no || q.i+1,px,py+1);
    positions.push([px,py]);
    if (q===b.owner) label={px,py,name:last(q.p)};
  }
  if (label) {
    // 이름이 인근 등번호나 공을 가리면 빈 쪽으로 옮긴다.
    c.font='700 16px PT,sans-serif'; c.lineJoin='round'; c.lineWidth=3.5;
    const half=Math.min(116,c.measureText(label.name).width)/2;
    let py=label.py, penalty=Infinity;
    for (const dy of [24,-24,40,-40]) {
      const candidate=label.py+dy;
      if (Math.abs(candidate-cy)>237/scale-10) continue;
      let cost=Math.abs(dy);
      for (const [u,v] of positions) if (Math.abs(u-label.px)<half+13 && Math.abs(v-candidate)<22) cost+=60;
      if (Math.abs(x-label.px)<half+7 && Math.abs(y-candidate)<16) cost+=40;
      if (cost<penalty) { py=candidate; penalty=cost; }
    }
    c.strokeStyle='#102014'; c.fillStyle='#fff';
    c.strokeText(label.name,label.px,py,116); c.fillText(label.name,label.px,py,116);
  }
  const height=mix(a.z,b.z), size=5.3+height*.16;
  shadow(x,y,size); disc(x,y-height*2,size,'white','#181a22'); // shape-ok: 공과 그림자
  c.save(); c.translate(x,y-height*2); c.rotate((x+y)/size);
  disc(0,0,size*.28,'#182032'); // shape-ok: 공의 회전을 보여 주는 무늬
  for (let i=0;i<5;i++) {
    c.rotate(2*Math.PI/5);
    disc(size*.79,0,size*.19,'#182032'); // shape-ok: 공의 회전을 보여 주는 무늬
  }
  c.restore();
}
