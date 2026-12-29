// 편지와 선수 화면에서 같은 협상 창을 연다.
import { G, ACT, draw, dlg, close, toast, btn, kv, bar, heat, esc, tabs } from './core.js';
import { my, wages, seasonEnd, plus } from '../sim/world.js';
import { banned } from '../sim/challenge.js';
import { full, nice, age } from '../sim/player.js';
import { eur, money, dfull } from '../sim/money.js';
import { STATUS, val, interest, intWord, demand, nego, offer, finish } from '../sim/market.js';
import { TOPIC, talk } from '../sim/people.js';
import { act, wrap } from '../sim/day.js';

const state = () => G.ui.deal;
const player = () => G.S.P[state().p];
const bid = () => G.S.bids.find(b => b.id === state().b);
const title = t => esc(full(player())) + ' · ' + t;
const end = t => { close(); draw(); if (t) toast(t); };
const letter = () => state().m || G.S.mail.find(m => !m.dn && (state().b != null ? m.bid === state().b : m.act && m.act.some(a => a[0] === state().kind + ':' + state().p)));
function answered(t) {
  const m = letter();
  if (m && !m.dn) { act(G.S, m, 'ok'); m.rp = t; }
}
export function respond(m, key, x) {
  const o = act(G.S, m, key, x);
  if (o.go) return G.open(o);
  end(o.t);
}
function start(kind, o) {
  const S = G.S, c = my(S), b = S.bids.find(b => b.id === o.b), p = S.P[b ? b.p : o.p];
  if (!c || !p || o.m && o.m.dn || o.b != null && !b) return toast('진행할 수 없는 요청입니다.');
  const own = kind === 'renew' || kind === 'talk' || kind === 'counter';
  const reason = !own && banned(S,age(p,S.day));
  if (reason) return toast(reason);
  if (own !== (p.c === c.id) || kind !== 'talk' && (p.pre || p.ln || p.nx > S.day && kind !== 'counter')) return toast('지금은 협상할 수 없습니다.');
  if (b && (p.c !== b.to || b.st !== ({ offer: 'counter', counter: 'ask', sign: 'talk' })[kind])) return toast('유효한 제안이 아닙니다.');
  const z = G.ui.deal = { ...o, kind, p: p.id };
  if (kind === 'talk') return dlg(title('개인 면담'), '<div class="g2 spx">' + TOPIC.map(([k,t]) => btn('dtalk:' + k, t)).join('') + '</div>');
  if (kind === 'counter' && (!b || !letter())) return toast('제안이 만료됐습니다.');
  if (kind === 'counter') { z.o = { fee: b.fee }; return panel(); }
  if (kind === 'offer') {
    const live = S.bids.find(x => x.p === p.id && x.fr === c.id && ['talk','wait','counter'].includes(x.st));
    if (!b && live) {
      if (live.st === 'wait') return toast('이미 제안을 보냈습니다.');
      return start(live.st === 'talk' ? 'sign' : 'offer', { b: live.id });
    }
    if (p.c < 0) return contract(z);
    z.o = { fee: b ? b.cf : val(S,p), so: b ? b.so : 0, sh: 100 };
    z.mode = 0;
    return panel();
  }
  if (kind === 'sign' && !b) return toast('제안이 만료됐습니다.');
  if (b && b.ln) return dlg(title('임대 계약'), kv('임대 종료', dfull(b.ut)) + kv('부담할 주급', eur(p.w * b.sh)), btn('close','취소') + btn('dsubmit','임대 확정','p'));
  contract(z);
}
function contract(z) {
  const d = demand(G.S, player(), my(G.S), 1);
  z.N = { d, mood: 100 };
  z.o = { w:d.w, st:d.st, y:d.y, rc:0, sb:d.sb };
  panel();
}
const field = (k, label, min, max, fmt = eur) => {
  const z = state(), v = z.o[k];
  const controls = [-1,1].map(d => btn('dstep:' + k + ':' + d, d < 0 ? '−' : '+','',d < 0 ? v <= min : v >= max));
  z.bounds[k] = [min,max];
  const amount = ['fee','w','rc','sb'].includes(k) ? btn('damount:' + k,'<b>' + fmt(v) + '</b>') : '<b>' + fmt(v) + '</b>';
  return '<div class="spx-field"><span>' + label + '</span>' + controls[0] + amount + controls[1] + '</div>';
};
function panel() {
  const S = G.S, c = my(S), p = player(), z = state(), b = bid(), N = z.N;
  z.bounds = {};
  let h, t, ok = '제안 보내기';
  if (N) {
    const d = N.d;
    t = z.kind === 'renew' ? '재계약' : '계약 협상';
    h = '<div class="ln2">기분 ' + bar(N.mood, heat(N.mood)) + N.mood + '%</div>' +
      '<b class="ye">' + (z.msg || intWord(interest(S,p,c,z.o.st))) + '</b>' +
      '<div>요구 조건 · ' + STATUS[d.st] + ' / 주급 ' + eur(d.w) + ' / ' + d.y + '년 / 계약금 ' + eur(d.sb) + '</div>' +
      field('st','팀 내 지위',0,4,v => STATUS[v]) + field('w','주급',50,10000000) + field('y','계약 기간',1,5,v => v + '년') +
      field('sb','계약금',0,1e9) + field('rc','바이아웃',0,2e9,v => v ? eur(v) : '없음') +
      kv('가용 주급', eur(c.wb - wages(S,c.id) + (p.c === c.id ? p.w : 0)));
    ok = '계약 제시';
  } else if (z.kind === 'counter') {
    t = '수정 제안';
    h = kv(esc(S.C[b.fr].n) + ' 제안', eur(b.fee)) + field('fee','요구 금액',50,2e9);
  } else {
    t = '영입 제안';
    const choices = ['완전 이적','임대'];
    if (p.ex - S.day <= 183) choices.push('보스만');
    h = (b ? kv('상대의 요구액', eur(b.cf)) : tabs(choices,z.mode,'dmode')) +
      kv('평가액',eur(val(S,p))) + kv('이적 예산', eur(c.tb)) +
      (z.mode === 2 ? kv('계약 만료 후 합류',dfull(p.ex + 1)) : z.mode === 1 ?
        field('sh','주급 부담',0,100,v => v + '%') + kv('임대 종료',dfull(seasonEnd(S.day))) :
        field('fee','이적료',0,2e9) + field('so','다음 이적료 배분',0,50,v => v + '%') + (p.rcl ? kv('바이아웃',eur(p.rcl)) : ''));
    if (z.mode === 2) ok = '개인 협상';
  }
  dlg(title(t), '<div class="spx spx-neg">' + h + '</div>', btn('close','취소') + btn('dsubmit',ok,'p'));
}
function submit() {
  const S = G.S, z = state(), p = player(), c = my(S), o = z.o;
  let b = bid();
  const reason = (z.kind === 'offer' || z.kind === 'sign') && banned(S,age(p,S.day));
  if (reason) return end(reason);
  if (z.kind === 'counter') return respond(letter(), 'neg:' + b.id, o.fee);
  if (z.N) {
    if (o.w + wages(S,c.id) - (p.c === c.id ? p.w : 0) > c.wb) return toast('급여 예산이 부족합니다.');
    if (b && b.fee > c.tb) return toast('이적 예산이 부족합니다.');
    const result = wrap(S,r => nego(S,r,p,c,o,z.N));
    if (!result.ok) { z.msg = result.t; return panel(); }
    if (result.ok < 0) {
      if (b) b.st = 'dead';
      answered(result.t);
      return end(result.t);
    }
    if (z.kind === 'renew') {
      p.st = o.st; p.w = o.w; p.ex = plus(seasonEnd(S.day),o.y - 1); p.rcl = o.rc;
      money(S,'bonus',o.sb);
    } else {
      if (!b) b = wrap(S,r => offer(S,r,p,{ bos:z.mode === 2 ? 1 : 0 }));
      wrap(S,r => finish(S,r,b,o));
    }
    answered(result.t);
    return end(result.t);
  }
  if (b && b.ln) {
    if (wages(S,c.id) + p.w * b.sh > c.wb) return toast('급여 예산이 부족합니다.');
    wrap(S,r => finish(S,r,b,{})); answered('임대 영입 확정'); return end('임대 영입을 확정했습니다.');
  }
  if (z.mode === 2) return contract(z);
  if (!z.mode && o.fee > c.tb) return toast('이적 예산이 부족합니다.');
  const next = wrap(S,r => offer(S,r,p,z.mode ? { ln:1, sh:o.sh / 100 } : { fee:o.fee, so:o.so }));
  if (b) { b.st = 'dead'; next.nn = (b.nn || 0) + 1; answered('수정 제안을 보냈습니다.'); }
  end('제안을 보냈습니다.');
}
for (const k of ['talk','renew','sign','offer','counter']) ACT['open_' + k] = o => start(k,o);
Object.assign(ACT, {
  damount(k) {
    const z = state();
    z.amount = z.o[k];
    dlg('금액 입력 (€)','<input class="tx" type="number" inputmode="numeric" data-i="dvalue" value="' + z.amount + '">',
      btn('dreturn','돌아가기') + btn('dset:' + k,'적용','p'));
  },
  dvalue(v) { state().amount = v === '' ? NaN : +v; },
  dreturn:panel,
  dset(k) {
    const z = state(), [lo,hi] = z.bounds[k];
    if (!Number.isInteger(z.amount) || z.amount < lo || z.amount > hi) return toast(eur(lo) + ' ~ ' + eur(hi) + ' 범위에서 입력하세요.');
    z.o[k] = z.amount; panel();
  },
  dmode(v) { state().mode = +v; panel(); },
  dstep(v) {
    const [k,d] = v.split(':'), z = state(), n = z.o[k], [lo,hi] = z.bounds[k];
    const step = k === 'sh' || k === 'so' ? 5 : k === 'y' || k === 'st' ? 1 : Math.max(50,nice(n * .1));
    const next = !n && k === 'rc' ? val(G.S,player()) : !n && k === 'sb' ? z.N.d.sb : n + step * +d;
    z.o[k] = Math.max(lo,Math.min(hi,next)); panel();
  },
  dsubmit: submit,
  dtalk(k) {
    const o = wrap(G.S,r => talk(G.S,r,player(),k));
    answered(o.t); draw(); dlg(title('면담 결과'),esc(o.t),btn('close','확인','p'));
  }
});
