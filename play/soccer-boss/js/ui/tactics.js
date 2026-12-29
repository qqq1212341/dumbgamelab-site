// 경기 중에는 tacticsView(S, o)와 tacticsActions를 재사용한다. 동작은 ACT에도 등록한다.
// o.live = {on:[지금 뛰는 선수 id], used:교체한 수, max:5, off:[나간 id]}.
// S.T(또는 o.T)의 xi, be를 편집한다. on과의 차이가 미확정 교체다. 확정과 경기 반영은 match.js가 맡는다.
// o.live는 읽기 전용이다. 퇴장 자리는 -1로 두고 be에는 실제 교체 후보만 넘긴다.
import { G, reg, ACT, draw, dlg, menu, close, toast, esc, btn, tabs, ic, nameOf, empty, heat, att } from './core.js';
import { my, squad, canPlay, newTac, autoPick, slotsOf } from '../sim/world.js';
import { last, prof, roleScore, rateAt, posText } from '../sim/player.js';
import { nextFx } from '../sim/day.js';
import { MORALE, POS, FORMS, TAC, STYLES, roleOf, rolesAt, ATTR, GKATTR } from '../data/football.js';

const tabNames = ['포메이션', '팀 형태', '수비', '공격', '세트피스', '주장'];
const columns = ['현재 역할', '사기', '최근 평점', '적합도'];
const jobs = { pen: '페널티킥', fk: '프리킥', cor: '코너킥', cap: '주장단' };
const copy = x => JSON.parse(JSON.stringify(x));
const ui = () => G.ui.tactic;
const context = () => {
  const S = G.S, u = ui();
  return { S, u, T: u.T || S.T, live: u.live };
};
const done = (reset = false) => { close(); draw(reset ? 0 : 1); };
const team = S => squad(S, S.me.club).filter(p => !p.rs);
const eligible = (S, p) => p && p.c === S.me.club && !p.rs && canPlay(S, p, S.me.club);
const pending = (T, live) => T.xi.filter(id => id >= 0 && !live.on.includes(id)).length;
const slot = (T, i) => T.sl[i][0];
const skill = (p, s) => Math.round(prof(p, s[0]) * .7 + roleScore(p, roleOf(s[2])) * .3);
function fit(p, s) {
  if (!p) return 5;
  const v = skill(p, s);
  return v >= 19 ? 0 : v >= 14 ? 1 : v >= 10 ? 2 : v >= 6 ? 3 : 4;
}
const badge = (p, s, text = s[2]) => '<span class="role" style="background-position:' + (fit(p, s) * 20) + '% 0">' + text + '</span>';
const direction = r => {
  const t = r.t;
  return (t.run || 0) > .1 ? 'up' : t.drop || t.run < 0 ? 'down' : '';
};
const arrow = r => direction(r) ? ic(direction(r)) : '';
const caption = (n, v = '') => '<div class="bh">' + n + '<span class="r">' + v + '</span></div>';
export const posY = [90, 74, 74, 74, 58, 58, 58, 42, 42, 42, 27, 27, 27, 11];
const idOf = (T, key) => key[0] === 'x' ? T.xi[+key.slice(1)] : +key.slice(1);
const selected = (u, key) => u.pick === key ? ' sel' : '';
const selectable = key => ' data-sb-key="' + key + '" data-drag="1" data-a="tcPick:' + key + '"';
const firstCaptain = T => T.cap.find(id => T.xi.includes(id));
function movement(r, x) {
  const d = direction(r), wide = r.t.wide && x !== .5 ? Math.sign((x - .5) * r.t.wide) : 0;
  if (!d && !wide) return '';
  const angle = d === 'down' ? 180 - wide * 45 : wide * (d ? 45 : 90);
  return '<span class="sb-arrow' + (d === 'down' && !wide ? ' retreat' : '') + '" style="transform:rotate(' + angle + 'deg)">' + ic('up').repeat(3) + '</span>';
}
// 같은 경기에서 뛴 횟수로 인접한 두 자리의 호흡을 표시한다.
function pairs(S, T) {
  let lines = '';
  T.sl.forEach(([pos, x], i) => {
    const p = S.P[T.xi[i]];
    if (!p || !p.rec || !pos) return;
    const y = posY[pos];
    for (let j = i + 1; j < T.sl.length; j++) {
      const q = S.P[T.xi[j]], [other, x2] = T.sl[j], y2 = posY[other];
      if (!q || !q.rec || Math.hypot((x - x2) * 145, y - y2) > 40) continue;
      const n = p.rec.filter((m, k) => m > 0 && q.rec[q.rec.length - p.rec.length + k] > 0).length;
      if (n) lines += '<line x1="' + x * 100 + '" y1="' + y + '" x2="' + x2 * 100 + '" y2="' + y2 + '" opacity="' + (.2 + n * .11) + '"/>'; // shape-ok: 동반 출전 연결선
    }
  });
  return '<svg class="sb-pairs" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + lines + '</svg>';
}
function board(S, T, u) {
  const cap = firstCaptain(T);
  return '<div class="board" data-drag="1">' + (u.pairs ? pairs(S, T) : '') + T.sl.map((s, i) => {
    const p = S.P[T.xi[i]], k = 'x' + i, r = roleOf(s[2]), missing = !eligible(S, p);
    const x = Math.max(10, Math.min(90, s[1] * 100));
    const label = u.roles ? s[2] : POS[s[0]][0];
    return '<button class="tk' + selected(u, k) + (missing ? ' hole' : '') + '" style="left:' + x + '%;top:' + posY[s[0]] + '%"' + selectable(k) +
      ' aria-label="' + POS[s[0]][1] + ' ' + (p ? nameOf(p) : '빈자리') + '">' +
      badge(p, s, label + (u.roles ? movement(r, s[1]) : '')) +
      '<b>' + (p ? esc(last(p)) : POS[s[0]][0]) + '</b>' +
      (p && cap === p.id ? '<span class="sb-cap">C</span>' : '') + '</button>';
  }).join('') + '<div class="brow"><b>' + FORMS[T.f].n + '</b><b>' + TAC.shape[0][2][T.t.men] + '</b></div></div>';
}
function detail(p, s, col) {
  if (!p && !s) return '';
  if (col === 0) return s ? badge(null, s) : ic('right');
  if (!p) return '–';
  if (col === 1) return '<b style="color:' + heat(p.mor * 100 / 6) + '">' + MORALE[p.mor] + '</b>';
  if (col === 2) {
    const lastFive = p.fo.slice(-5);
    return lastFive.length ? (lastFive.reduce((a, v) => a + v, 0) / lastFive.length).toFixed(2) : '–';
  }
  if (!s) return '–';
  const v = skill(p, s);
  return '<b style="color:' + heat(v * 5) + '">' + v + '/20</b>';
}
function roster(S, T, u, live) {
  const match = live && G.ui.match;
  const lineup = match && match.M ? match.M.T[match.me].u : [];
  const rows = T.xi.concat(T.be), rest = live ? [] : team(S).filter(p => !rows.includes(p.id)).map(p => p.id);
  const chosen = u.pick && u.pick[0] === 'x' ? T.sl[+u.pick.slice(1)] : null;
  const title = live ? '교체 ' + (live.used + pending(T, live)) + ' / ' + live.max : '선수단';
  return '<div class="col grow sb-list">' + caption(title, btn('tcList', columns[u.column] + ' ' + ic('down'))) +
    '<div class="sb-scroll grow"><div class="sc" data-drag="1">' + rows.concat(rest).map((id, i) => {
      const p = S.P[id], xi = i < 11, bench = !xi && i < rows.length, key = xi ? 'x' + i : 'p' + id;
      const tag = xi ? POS[slot(T, i)][0] : bench ? 'S' + (i - 10) : '–';
      const playing = lineup.find(q => q.p.id === id);
      const condition = playing ? playing.cond : p ? p.cond : 0;
      const warning = playing && playing.hurt || p && p.inj ? '부상' : p && p.sus ? '정지' : p && !eligible(S, p) ? '제외' : '';
      const name = p ? nameOf(p) : live ? '퇴장' : '빈자리';
      const target = u.column === 3 && chosen ? chosen : T.sl[i];
      const ring = '<span class="cnd" style="border-color:' + (p ? heat((condition - 45) * 2) : '#48556d') + '" title="몸 상태 ' + Math.round(condition) + '%"></span>';
      return '<div class="rw' + selected(u, key) + '" data-sb-key="' + key + '">' +
        '<button class="sb-pick"' + selectable(key) + '><span class="pos' + (xi ? ' s' : '') + '">' + tag + '</span>' + ring +
        '<span class="nm">' + name + (p ? '<small>' + posText(p) + '</small>' : '') + '</span>' +
        (warning ? '<span class="tg r">' + warning + '</span>' : '') + '</button>' +
        '<button class="sb-role-btn" aria-label="' + (xi ? roleOf(T.sl[i][2]).ko : name) + '" data-a="' + (xi ? 'tcRole:' + i : 'tcPlayer:' + id) + '">' +
        detail(p, target, u.column) + '</button></div>';
    }).join('') + '</div><i class="sb-thumb" aria-hidden="true"></i></div></div>';
}
function scrollMarker(list) {
  if (!list || !list.isConnected || !list.scrollHeight) return;
  const thumb = list.nextElementSibling;
  thumb.style.height = list.clientHeight * 100 / list.scrollHeight + '%';
  thumb.style.top = list.scrollTop * 100 / list.scrollHeight + '%';
}
function formation(T) {
  return '<div class="sb-dialog">' + caption('포메이션') + '<div class="sb-forms">' + FORMS.map((f, i) =>
    btn('tcForm:' + i, f.n, T.f === i ? 'p' : '')).join('') + '</div>' + caption('전술 스타일') +
    STYLES.map(([n, d], i) => '<button class="rw" data-a="tcStyle:' + i + '"><span class="nm">' + n + '<small>' + d + '</small></span>' + ic('right') + '</button>').join('') + '</div>';
}
function instructions(T, k) {
  return '<div class="sc grow pn sb-instr">' + TAC[k].map(([key, n, options, help, multi]) =>
    '<div class="sb-group"><b>' + n + '</b><div class="sb-options">' + options.map((text, j) =>
      btn('tcSet:' + key + ':' + j, text, (multi ? T.t[key].includes(j) : T.t[key] === j) ? 'p' : '')).join('') +
    '</div></div><small class="mu">' + help + '</small>').join('') + '</div>';
}
const order = (T, k) => k === 'cap' ? T.cap : T.sp[k];
const priority = (p, k) => k === 'cap' ? p.a[10] : k === 'pen' ? p.a[4] * 1.2 + p.a[9] : k === 'cor' ? p.a[1] * 1.4 + p.a[6] : p.a[4] * .8 + p.a[6] + p.a[3] * .4;
function setPieces(S, T, u) {
  const k = u.job, ids = order(T, k), ps = team(S).filter(p => k === 'cap' || p.m).sort((a, b) => priority(b, k) - priority(a, k));
  const keys = { pen: [4, 9], fk: [4, 6, 3], cor: [1, 6], cap: [10] }[k];
  return '<div class="sb-jobs col grow">' + (k === 'cap' ? '' : tabs(Object.values(jobs).slice(0, 3), Object.keys(jobs).indexOf(k), 'tcJob')) +
    '<div class="sb-split grow"><div class="sc grow pn">' + caption('우선순위', btn('tcRank', '자동 지정')) +
    (ids.length ? ids.map((id, i) => '<div class="rw"><b class="n">' + (i + 1) + '</b><span class="nm">' + (S.P[id] ? nameOf(S.P[id]) : '이적') + '</span>' +
      btn('tcUp:' + i, ic('up'), '', !i) + btn('tcRemove:' + i, ic('close')) + '</div>').join('') : empty(k === 'cap' ? '주장을 지정하세요.' : '미지정 시 경기 중 자동으로 정한다.')) +
    '</div><div class="sc grow pn">' + caption('후보', keys.map(i => ATTR[i]).join(' · ')) +
    ps.filter(p => !ids.includes(p.id)).map(p => '<button class="rw" data-a="tcAdd:' + p.id + '"><span class="pos">' + POS[p.m][0] + '</span><span class="nm">' + nameOf(p) + '</span>' +
    keys.map(j => att(p.a[j])).join('') + ic('plus') + '</button>').join('') + '</div></div></div>';
}
function controls(T, u, live) {
  const sel = u.pick, x = sel && sel[0] === 'x', id = sel && idOf(T, sel);
  if (sel) return btn('tcCancel', ic('close') + ' 선택 해제') + (x ? btn('tcRole:' + sel.slice(1), '역할 · 움직임') : '') +
    (x && !live && id >= 0 ? btn('tcClear:' + sel.slice(1), '선발 제외') : '') +
    (!live && id >= 0 && (!x || T.be.length < 9) ? btn('tcBench:' + id, T.be.includes(id) ? '명단 제외' : '교체 명단에 추가') : '') +
    (id >= 0 && !live ? btn('ps:' + id, '선수 정보') : '') + '<span class="nm mu">바꿀 선수를 선택하세요</span>';
  return btn('tcBuild', '전술 만들기') + btn('tcList', '보기') +
    (live ? btn('tcAuto', '포지션 정리') + btn('tcSubs', '교체 명단') : btn('go:report', '팀 리포트') + btn('go:reserves', '2군')) +
    btn('tcActions', '동작', 'a');
}
export function tacticsView(S, o = {}) {
  const live = o.live || null, T = o.T || S.T;
  let u = ui();
  if (!u || u.club !== S.me.club || !!u.live !== !!live || u.T !== T) {
    u = G.ui.tactic = { club: S.me.club, tab: 0, roles: true, pairs: false, column: 0, job: 'pen', pick: null };
  }
  u.live = live; u.T = T;
  // 첫 전술은 새 감독 취임 시 저장 목록과 객체를 공유한다. 편집 전에 분리한다.
  if (!live && S.TS[0] === T) S.TS[0] = copy(T);
  if (u.pick && u.pick[0] === 'p' && !team(S).some(p => p.id === idOf(T, u.pick) && !T.xi.includes(p.id))) u.pick = null;
  const k = u.tab;
  if (!k && typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(() => scrollMarker(document.querySelector('.sb-scroll>.sc')));
  return '<div class="sb-tac grow col">' + tabs(tabNames, k, 'tcTab') + '<div class="sb-split grow">' +
    (k === 0 ? board(S, T, u) + roster(S, T, u, live) : k >= 4 ? setPieces(S, T, u) : instructions(T, ['shape', 'def', 'att'][k - 1])) +
    '</div><div class="sb-controls">' + controls(T, u, live) + '</div></div>';
}

// 명단 밖 선수를 교체 후보와 바꾸거나 후보를 선발에 투입한다.
function swap(a, b) {
  const { S, T, u, live } = context();
  const fail = msg => { u.pick = null; done(); toast(msg); };
  if (a === b) return;
  if (b[0] === 'x' && a[0] !== 'x') return swap(b, a);
  const x = idOf(T, a), y = idOf(T, b), i = +a.slice(1), j = +b.slice(1);
  if (live && (x < 0 || y < 0 || live.off.includes(x) || live.off.includes(y))) return fail('이미 경기에서 나간 선수다.');
  const xi = T.xi.slice(), be = T.be.slice();
  if (a[0] === 'x') {
    if (b[0] === 'x') { xi[i] = y; xi[j] = x; }
    else {
      const index = be.indexOf(y);
      if (!eligible(S, S.P[y]) || (live && index < 0)) return fail('투입할 수 없는 선수다.');
      xi[i] = y;
      if (index >= 0) {
        if (eligible(S, S.P[x])) be[index] = x;
        else be.splice(index, 1);
      }
    }
  } else {
    const m = be.indexOf(x), n = be.indexOf(y);
    if (m < 0 && n < 0) return fail('선발 또는 교체 선수를 선택하세요.');
    if (m >= 0 && !eligible(S, S.P[y]) || n >= 0 && !eligible(S, S.P[x])) return fail('출전할 수 없는 선수다.');
    if (m >= 0) be[m] = y;
    if (n >= 0) be[n] = x;
  }
  if (live && live.used + pending({ xi }, live) > live.max) return fail('교체 가능 인원을 모두 썼다.');
  T.xi = xi; T.be = be; u.pick = null; done();
}
function roleDialog(i) {
  const { S, T } = context(), s = T.sl[i], p = S.P[T.xi[i]], list = rolesAt(s[0]);
  const names = s[0] ? ATTR : GKATTR.concat(ATTR.slice(7));
  const items = list.map(r => '<button class="rw' + (r.id === s[2] ? ' sel' : '') + '" data-a="tcChoose:' + i + ':' + r.id + '">' + badge(p, [s[0], s[1], r.id]) +
    '<span class="nm"><b>' + r.ko + ' ' + arrow(r) + '</b><small>' + r.desc + '</small><small>' + r.key.map(j => names[j]).join(' · ') + '</small></span>' +
    (p ? att(Math.round(roleScore(p, r))) : '') + '</button>').join('');
  const runs = ['up', 'down'].map(dir => {
    const candidates = list.filter(r => direction(r) === dir);
    if (!candidates.length) return '';
    const best = candidates.sort((a, b) => (b.t.run || 0) - (a.t.run || 0) + (b.t.drop || 0) - (a.t.drop || 0))[0];
    return btn('tcChoose:' + i + ':' + best.id, ic(dir) + (dir === 'up' ? '전진' : '내려오기') + ' · ' + best.id, best.id === s[2] ? 'on' : '');
  }).join('');
  const move = s[0] ? '<div class="sb-controls">' + btn('tcMove:' + i + ':-1', ic('back') + ' 왼쪽') + btn('tcMove:' + i + ':0', '기본 위치') + btn('tcMove:' + i + ':1', '오른쪽 ' + ic('right')) + '</div>' : '';
  dlg((p ? nameOf(p) + ' · ' : '') + POS[s[0]][1] + ' · 역할과 움직임', '<div class="sb-dialog">' + items + '<div class="sb-controls">' + runs + '</div>' + move + '</div>');
}

// 현재 선발 안에서만 재배치한다. 경기 중에는 후보가 자동 투입되지 않는다.
function arrange(S, T) {
  const score = (id, i) => S.P[id] ? rateAt(S.P[id], slot(T, i)) : 0;
  for (let n = 0; n < 11; n++) {
    let change = false;
    for (let i = 0; i < 11; i++) for (let j = i + 1; j < 11; j++) {
      const a = T.xi[i], b = T.xi[j];
      if (a < 0 || b < 0) continue;
      if (score(a, j) + score(b, i) > score(a, i) + score(b, j) + .1) {
        T.xi[i] = b; T.xi[j] = a; change = true;
      }
    }
    if (!change) break;
  }
}
function apply(S, T, live, plan) {
  const next = copy(plan);
  if (live) { next.xi = T.xi.slice(); next.be = T.be.slice(); }
  else {
    next.xi = next.xi.map(id => eligible(S, S.P[id]) ? id : -1);
    next.be = next.be.filter(id => eligible(S, S.P[id]));
  }
  next.cap = next.cap.filter(id => S.P[id] && S.P[id].c === S.me.club && !S.P[id].rs);
  for (const k in next.sp) next.sp[k] = next.sp[k].filter(id => S.P[id] && S.P[id].c === S.me.club && !S.P[id].rs);
  Object.assign(T, next);
  if (live) arrange(S, T);
  ui().tab = 0; ui().pick = null; done(true);
}
function files() {
  const { S, T, live } = context();
  dlg('전술 관리', '<div class="sb-dialog"><div class="sb-controls">' +
    btn('tcNew', ic('plus') + ' 새 전술') + (live ? '' : btn('tcSave', '현재 전술 저장', 'p')) + '</div>' +
    S.TS.map((x, i) => '<div class="rw"><span class="nm">' + esc(x.n) + '<small>' + FORMS[x.f].n + ' · ' + TAC.shape[0][2][x.t.men] + '</small></span>' +
    btn('tcLoad:' + i, '불러오기', '', x === T) + (live ? '' : btn('tcDelete:' + i, '삭제', '', x === T)) + '</div>').join('') + '</div>');
}
export const tacticsActions = {
  tcTab(v) {
    const u = ui();
    u.tab = +v; u.pick = null;
    if (u.tab === 5) u.job = 'cap';
    else if (u.job === 'cap') u.job = 'pen';
    done(true);
  },
  tcSubs() {
    tacticsActions.tcTab(0);
    const list = document.querySelector('.sb-scroll>.sc');
    if (list && list.children[11]) list.scrollTop = list.children[11].offsetTop - list.children[0].offsetTop;
    else toast('남은 교체 선수가 없다.');
  },
  tcList() {
    const u = ui();
    menu('보기', columns.map((n, i) => ['tcColumn:' + i, n, u.column === i ? 'on' : '']).concat([
      ['tcOverlay:roles', '역할 표시 ' + (u.roles ? ic('check') : ''), u.roles ? 'on' : ''],
      ['tcOverlay:pairs', '짝 관계 ' + (u.pairs ? ic('check') : ''), u.pairs ? 'on' : '']
    ]));
  },
  tcColumn(v) { ui().column = +v; ui().tab = 0; done(); },
  tcOverlay(v) {
    const u = ui();
    u[v] = !u[v]; u.tab = 0; done();
    if (v === 'pairs' && u.pairs) toast(document.querySelector('.sb-pairs line') ? '최근 6경기에서 함께 출전한 횟수가 많을수록 선이 진해진다.' : '최근 6경기에서 함께 출전한 짝이 없다.');
  },
  tcBuild() { dlg('전술 만들기', formation(context().T), btn('tcNew', '새 전술로 시작')); },
  tcActions() {
    const { live } = context();
    const options = [['tcAuto', live ? '포지션 정리' : '자동 선발'], ['tcOpp', '상대 지시'], ['tcFiles', '전술 불러오기']];
    if (!live) options.push(['tcSave', '전술 저장']);
    menu('동작', options);
  },
  tcOpp() {
    const { S, T } = context(), f = nextFx(S);
    const rival = f && S.C[f.h === S.me.club ? f.a : f.h];
    dlg('상대 지시' + (rival ? ' · ' + esc(rival.n) : ''), '<div class="sb-dialog">' +
      TAC.def.filter(x => ['lin', 'clo', 'tak'].includes(x[0])).map(([k, name, choices]) =>
        caption(name) + '<div class="sb-forms">' + choices.map((n, i) => btn('tcOppSet:' + k + ':' + i, n, T.t[k] === i ? 'p' : '')).join('') + '</div>').join('') + '</div>', btn('close', '확인', 'p'));
  },
  tcOppSet(v) { tacticsActions.tcSet(v); tacticsActions.tcOpp(); },
  tcPick(key) {
    const { T, u, live } = context();
    const id = idOf(T, key);
    if (live && (id < 0 || live.off.includes(id))) {
      u.pick = null; draw(); return toast('이미 경기에서 나간 선수다.');
    }
    if (u.pick === key) {
      if (key[0] === 'x') return roleDialog(+key.slice(1));
      u.pick = null;
    } else if (u.pick) return swap(u.pick, key);
    else u.pick = key;
    draw();
  },
  tcPlayer(v) {
    const { live } = context();
    if (live || ui().pick) return tacticsActions.tcPick('p' + v);
    ACT.ps(v);
  },
  tcCancel() { ui().pick = null; done(); },
  tcClear(v) {
    const { T, live, u } = context();
    if (live) return;
    T.xi[+v] = -1; u.pick = null; done();
  },
  tcBench(v) {
    const { T, S, live, u } = context(), id = +v, i = T.be.indexOf(id);
    if (live) return;
    if (i >= 0) T.be.splice(i, 1);
    else {
      if (!eligible(S, S.P[id])) return toast('출전할 수 없는 선수다.');
      if (T.be.length >= 9) return toast('교체 명단이 찼다. 바꿀 후보를 누르세요.');
      T.xi = T.xi.map(x => x === id ? -1 : x);
      T.be.push(id);
    }
    u.pick = null; done();
  },
  tcAuto() {
    const { T, S, live, u } = context();
    if (live) arrange(S, T); else autoPick(S, T);
    u.pick = null; u.tab = 0; done(true);
    toast(live ? '현재 선수의 위치를 정리했다.' : '선발 ' + T.xi.filter(id => id >= 0).length + '명 · 교체 ' + T.be.length + '명');
  },
  tcRole(v) { roleDialog(+v); },
  tcChoose(v) {
    const [i, role] = v.split(':'), { T, u } = context();
    T.sl[i][2] = role; u.pick = null; done();
  },
  tcMove(v) {
    const [i, d] = v.split(':').map(Number), { T, u } = context(), s = T.sl[i];
    const x = d ? s[1] + d * .08 : FORMS[T.f].s[i][1];
    if (x < .09 || x > .91 || T.sl.some((a, j) => j !== i && posY[a[0]] === posY[s[0]] && Math.abs(a[1] - x) < .18)) return toast('더 이동할 공간이 없다.');
    s[1] = x; u.pick = null; done();
  },
  tcForm(v) {
    const { S, T, u } = context();
    if (T.f !== +v) { T.f = +v; T.n = FORMS[v].n; T.sl = slotsOf(+v); T.arr = {}; arrange(S, T); }
    u.tab = 0; u.pick = null; done();
  },
  tcStyle(v) {
    const { T } = context();
    T.t = copy({ ...newTac().t, ...STYLES[v][2] });
    done(); toast(STYLES[v][0] + ' 전술을 적용했다.');
  },
  tcSet(v) {
    const [k, x] = v.split(':'), { T } = context();
    if (k === 'fin') T.t.fin = T.t.fin.includes(+x) ? T.t.fin.filter(y => y !== +x) : T.t.fin.concat(+x);
    else T.t[k] = +x;
    draw();
  },
  tcJob(v) { ui().job = Object.keys(jobs)[v]; done(true); },
  tcRank() {
    const { T, S, u } = context(), k = u.job, arr = order(T, k);
    const list = team(S).filter(p => k === 'cap' || p.m).sort((a, b) => priority(b, k) - priority(a, k));
    arr.splice(0, arr.length, ...list.slice(0, 3).map(p => p.id)); draw(0);
  },
  tcAdd(v) { const { T, u } = context(); order(T, u.job).push(+v); draw(); },
  tcRemove(v) { const { T, u } = context(); order(T, u.job).splice(+v, 1); draw(); },
  tcUp(v) {
    const { T, u } = context(), a = order(T, u.job);
    if (+v > 0) a.splice(+v - 1, 0, ...a.splice(+v, 1));
    draw();
  },
  tcFiles: files,
  tcNew() { menu('새 전술 · 포메이션 선택', FORMS.map((f, i) => ['tcCreate:' + i, f.n])); },
  tcCreate(v) {
    const { T, S, live } = context(), next = newTac(+v);
    if (!live) autoPick(S, next);
    apply(S, T, live, next);
  },
  tcSave() {
    const { T } = context();
    dlg('전술 저장', '<input class="tx" id="sb-plan-name" maxlength="28" value="' + esc(T.n) + '" aria-label="전술 이름">', btn('close', '취소') + btn('tcStore', '저장', 'p'));
  },
  tcStore() {
    const { S, T, live } = context();
    if (live) return;
    const plan = copy(T);
    plan.n = document.querySelector('#sb-plan-name').value.trim() || FORMS[T.f].n;
    S.TS.push(plan); done(); toast('전술을 저장했다.');
  },
  tcLoad(v) { const { S, T, live } = context(); apply(S, T, live, S.TS[v]); },
  tcDelete(v) { dlg('저장 전술 삭제', esc(G.S.TS[v].n), btn('close', '취소') + btn('tcErase:' + v, '삭제', 'd')); },
  tcErase(v) { G.S.TS.splice(+v, 1); draw(); files(); }
};

// 경기장과 목록 사이 드래그. 회전한 화면에서도 판 좌표로 변위를 잰다.
function dragStart(e) {
  const src = e.target.closest('.sb-tac [data-sb-key][data-drag]');
  if (!src || e.button !== 0 || !e.isPrimary || G.busy) return;
  const start = G.pt(e), token = src.classList.contains('tk');
  let active = false, target = null;
  function move(ev) {
    if (ev.pointerId !== e.pointerId) return;
    const point = G.pt(ev), dx = point.x - start.x, dy = point.y - start.y;
    if (!active && Math.hypot(dx, dy) < 7) return;
    if (!active && !token && Math.abs(dy) > Math.abs(dx)) return finish(ev, true);
    active = true;
    src.classList.add('drag'); src.style.transform = (token ? 'translate(-50%,-40%) ' : '') + 'translate(' + dx + 'px,' + dy + 'px)';
    const el = document.elementFromPoint(ev.clientX, ev.clientY);
    if (target) target.classList.remove('sb-drop');
    target = el && el.closest('.sb-tac [data-sb-key]');
    if (target) target.classList.add('sb-drop');
  }
  function finish(ev, cancel) {
    if (e.pointerId !== ev.pointerId) return;
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', up);
    document.removeEventListener('pointercancel', abort);
    if (!active) return;
    if (target) target.classList.remove('sb-drop');
    src.classList.remove('drag'); src.style.transform = '';
    G.drag = 1; setTimeout(() => { G.drag = 0; }, 80);
    if (!cancel && src.isConnected && target && target.dataset.sbKey !== src.dataset.sbKey) {
      swap(src.dataset.sbKey, target.dataset.sbKey);
      if (!ui().live && !G.live && G.save) G.save();
    }
  }
  function up(ev) { move(ev); finish(ev, false); }
  function abort(ev) { finish(ev, true); }
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', abort);
}
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', dragStart);
  document.addEventListener('scroll', e => {
    if (e.target.matches && e.target.matches('.sb-scroll>.sc')) scrollMarker(e.target);
  }, true);
}
Object.assign(ACT, tacticsActions);
reg('tactics', { g: 'club', t: S => esc(my(S).n), nm: '전술', s: S => '전술 - ' + tabNames[ui() && ui().T === S.T ? ui().tab : 0], v: tacticsView, a: tacticsActions,
  help: '선수를 끌거나 두 명을 차례로 눌러 자리를 바꾼다. 역할을 누르면 움직임을 고를 수 있다. 초록색은 익숙한 자리, 빨간색은 낯선 자리다.' });
