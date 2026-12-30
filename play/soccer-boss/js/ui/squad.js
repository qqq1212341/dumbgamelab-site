// 선수단 · 훈련 · 팀 리포트 · 다이내믹스 · 의무실 · 2군
import { G, reg, go, draw, dlg, menu, close, toast, esc, crest, face, flag, star, form, bar, heat, btn, tabs, empty, ic, nameOf, marks, att } from './core.js';
import { offer, md } from './shop.js';
import { SHOP } from '../config-shop.js';
import { my, squad, level, autoPick, LINEKO, canPlay, league } from '../sim/world.js';
import { full, last, age, apps, avgR, value, listName, posText, prof, rateAt, stars, bestRole } from '../sim/player.js';
import { coachView, staffOf } from '../sim/people.js';
import { nextFx } from '../sim/day.js';
import { eur, dfull, dstr } from '../sim/money.js';
import { POS, LINE, ATTR, GKATTR, STATUS, MORALE, PERSON, rolesAt, roleOf } from '../data/football.js';

const all = S => squad(S, S.me.club);
const first = S => all(S).filter(p => !p.rs);
const available = (S, p) => canPlay(S, p, S.me.club) && !p.rs;
const mean = (ps, fn) => ps.reduce((sum, p) => sum + fn(p), 0) / (ps.length || 1);
const desc = fn => (a, b) => fn(b) - fn(a);
const morale = p => '<b style="color:' + heat(p.mor * 100 / 6) + '">' + MORALE[p.mor] + '</b>';
const condition = p => '<b style="color:' + heat((p.cond - 45) * 2) + '">' + Math.round(p.cond) + '%</b>';
const natural = p => POS[p.m][0];
const attrs = p => p.m ? ATTR : GKATTR.concat(ATTR.slice(7));
const label = (t, r = '') => '<div class="bh">' + t + '<span class="r">' + r + '</span></div>';
const row = (p, h) => '<button class="rw" data-a="ps:' + p.id + '">' + h + '</button>';
const player = p => '<span class="nm">' + nameOf(p) + '<small>' + natural(p) + ' · ' + age(p, G.S.day) + '세</small></span>';
const scroll = h => '<div class="sc pn grow">' + h + '</div>';
const section = (t, h) => '<div class="col grow">' + label(t) + scroll(h) + '</div>';
const refresh = () => { close(); draw(); };
function screen(id, title, names, body, actions = {}, foot) {
  const index = () => G.ui['sq_' + id] || 0;
  reg(id, { g: 'club', t: S => esc(my(S).n), s: () => title, f: foot,
    v(S) {
      const k = index();
      return '<div class="sb-team grow col">' + tabs(names, k, 'sqTab') + body(S, k) + '</div>';
    },
    a: { sqTab(v) { G.ui['sq_' + id] = +v; draw(0); }, ...actions }
  });
}

// 표의 제목과 정렬 기준을 한 곳에 둔다.
const views = ['일반', '자세히', '계약', '기록', '능력치'];
const filters = ['전 포지션', ...LINEKO, ...POS.map(x => x[1])];
const byPosition = (p, i) => !i || (i <= 4 ? POS.some((x, k) => LINE(k) === i - 1 && prof(p, k) >= 10) : prof(p, i - 5) >= 10);
const skillGroups = ['기술', '정신', '신체', '골키퍼'];
function columns(S, k) {
  const T = S.T, ref = level(S, S.me.club), group = G.ui.sqAttr || 0;
  const position = p => {
    const i = T.xi.indexOf(p.id), j = T.be.indexOf(p.id);
    return i >= 0 ? i : j >= 0 ? 11 + j : 20 + p.m;
  };
  const base = [
    ['', 5, position, p => {
      const i = position(p);
      return i < 20 ? '<span class="pos' + (i < 11 ? ' s' : '') + '">' + (i < 11 ? POS[T.sl[i][0]][0] : '교체' + (i - 10)) + '</span>' : '<span class="mu">–</span>';
    }],
    ['선수', '1fr', listName, p => face(p) + '<span class="nm"><b>' + esc(last(p) === p.n[1] ? p.n[1] : nameOf(p)) + '</b><small>' + (marks(S, p) || (position(p) > 10 ? posText(p).split(',')[0] + ' · ' : last(p) === p.n[1] ? esc(p.n[0]) + ' · ' : '') + age(p, S.day) + '세') + '</small></span>']
  ];
  const rating = ['평점', 5, p => avgR(p.s), p => apps(p.s) ? '<b>' + avgR(p.s).toFixed(1) + '</b>' : '–'];
  const stat = (n, key) => [n, 4, p => p.s[key]];
  if (k === 0) return base.concat([['기량', 9.6, p => p.ca, p => star(stars(p.ca, ref))], ['사기', 5.4, p => p.mor, morale], ['체력', 5, p => p.cond, condition]]);
  if (k === 1) return base.concat([['국적', 4, p => p.nat, p => flag(p.nat)], ['주발', 4.6, p => p.ft[0] - p.ft[1], p => Math.min(...p.ft) >= 15 ? '양발' : p.ft[0] === 20 ? '왼발' : '오른발'], ['잠재력', 9.6, p => p.pa, p => star(stars(p.pa, ref))]]);
  if (k === 2) return base.concat([['몸값', 7, p => value(p, S.day, my(S).rep), (p, v) => eur(v)], ['주급', 7, p => p.w, p => eur(p.w)], ['만료', 5.4, p => p.ex, p => dfull(p.ex).split(' ')[0]]]);
  if (k === 3) return base.concat([['출전', 4, p => apps(p.s)], stat('골', 'g'), stat('도움', 'as'), rating]);
  const from = [0, 7, 14, 0][group], names = group === 3 ? GKATTR : ATTR.slice(from, from + 7);
  return [['선수', '1fr', listName, p => '<b class="nm">' + nameOf(p) + '</b>']].concat(names.map((n, i) => [n, 4, p => p.a[from + i], (p, v) => att(v)]));
}
function table(S, k) {
  const cols = columns(S, k), sort = G.ui.sqSort || [0, 1], by = (cols[sort[0]] || cols[0])[2], g = G.ui.sqAttr || 0;
  const ps = first(S).filter(p => byPosition(p, G.ui.sqFilter) && (k !== 4 || g === 1 || g === 2 || (p.m === 0) === (g === 3)));
  ps.sort((a, b) => {
    const x = by(a), y = by(b);
    return sort[1] * (typeof x === 'string' ? x.localeCompare(y, 'ko') : x - y);
  });
  const grid = cols.map(c => typeof c[1] === 'number' ? c[1] + 'rem' : 'minmax(0,' + c[1] + ')').join(' ');
  const head = cols.map((c, i) => '<button data-a="sqSort:' + i + '"' + (sort[0] === i ? ' class="ye">' + ic(sort[1] === 1 ? 'up' : 'down') : '>') + c[0] + '</button>').join('');
  return '<div class="sc grow sb-grid" style="--cols:' + grid + '"><div class="sb-head">' + head + '</div>' +
    (ps.map(p => '<button class="sb-line" data-a="ps:' + p.id + '">' + cols.map(c => '<span>' + (c[3] ? c[3](p, c[2](p)) : esc(c[2](p))) + '</span>').join('') + '</button>').join('') || empty('조건에 맞는 선수가 없다.')) + '</div>';
}
screen('squad', '선수단', views, table, {
  sqTab(v) { G.ui.sq_squad = +v; G.ui.sqSort = null; draw(0); },
  sqSort(v) {
    const a = G.ui.sqSort || [0, 1];
    G.ui.sqSort = [+v, a[0] === +v ? -a[1] : +v < 2 ? 1 : -1]; draw(0);
  },
  sqFilter() { menu('포지션', filters.map((n, i) => ['sqPos:' + i, n, i === (G.ui.sqFilter || 0) ? 'on' : ''])); },
  sqPos(v) { G.ui.sqFilter = +v; close(); draw(0); },
  sqSkills() { menu('능력치', skillGroups.map((n, i) => ['sqGroup:' + i, n])); },
  sqGroup(v) { G.ui.sqAttr = +v; G.ui.sqSort = null; G.ui.sqFilter = 0; close(); draw(0); },
  sqPick() {
    autoPick(G.S, G.S.T); G.ui.sqSort = null; G.ui.sqFilter = 0; G.ui.sq_squad = 0; draw(0);
    toast('선발 ' + G.S.T.xi.filter(i => i >= 0).length + '명 · 교체 ' + G.S.T.be.length + '명');
  }
}, () => [['sqFilter', filters[G.ui.sqFilter || 0]], G.ui.sq_squad === 4 ? ['sqSkills', skillGroups[G.ui.sqAttr || 0] + ' 능력'] : ['go:reserves', '2군'], ['sqPick', '자동 선발', 'ac']]);

// 팀 중점은 개인 훈련의 중점 능력에 일괄 적용한다.
const intensity = ['가볍게', '보통', '강하게'];
const focus = [['균형', -1, -1], ['공격', 4, 4], ['수비', 5, 5], ['패스', 3, 6], ['체력', 15, 15], ['팀워크', 13, 13]];
const training = p => p.tf || {};
const mentor = (S, p) => p.mn != null && S.P[p.mn] && S.P[p.mn].c === p.c ? S.P[p.mn] : null;
const choices = (names, v, a) => '<div class="sb-choices">' + names.map((n, i) => btn(a + ':' + i, n, v === i ? 'p' : '')).join('') + '</div>';
function teamTraining(S) {
  const f = nextFx(S), c = my(S), ps = all(S);
  const current = focus.findIndex(x => ps.every(p => (training(p).at == null ? -1 : p.tf.at) === x[p.m ? 1 : 2]));
  const opp = f && S.C[f.h === c.id ? f.a : f.h];
  return '<div class="sb-split grow">' + scroll(label('팀 중점', current < 0 ? '개별 설정' : focus[current][0]) +
    choices(focus.map(x => x[0]), current, 'sqFocus') + label('팀 훈련 강도') + choices(intensity, S.tr.int, 'sqHard') +
    '<div class="ph mu">강도를 높이면 성장이 빨라지고 회복은 느려진다.</div>' +
    '<div class="rw">훈련 시설 ' + att(c.tf) + '<span class="grow"></span>코치 ' + staffOf(S, c.id, 1).length + '명</div>') +
    scroll(label('경기 준비', f ? dstr(f.d) : '') + (f ? '<button class="rw" data-a="club:' + opp.id + '">' + crest(opp) + '<b class="nm">' + esc(opp.n) + '</b>' + (f.d === S.day ? '오늘' : f.d - S.day + '일 뒤') + '</button>' : empty('예정된 경기가 없다.')) +
    '<div class="rw"><span class="grow">선발 평균 몸 상태</span>' + condition({ cond: mean(S.T.xi.map(id => S.P[id]).filter(Boolean), p => p.cond) }) + '</div>' +
    '<div class="sb-plan">' + btn('sqPrep:0', '선발진에 현재 전술 역할 훈련 적용') + btn('sqPrep:1', '회복 우선 · 팀 훈련 강도 낮추기') + btn('go:tactics', '전술과 선발 확인') + '</div>') + '</div>';
}
function individual(S, k) {
  const ps = all(S).sort(desc(p => k === 2 ? p.b : p.ca));
  return scroll(label(k === 2 ? '멘티와 멘토' : '개인 훈련', ps.length + '명') + ps.map(p => {
    const tf = training(p), m = mentor(S, p);
    return '<div class="rw"><button class="sb-name" data-a="ps:' + p.id + '">' + face(p) + player(p) + '</button>' +
      (k === 2 ?
        btn('sqEdit:mn:' + p.id, m ? nameOf(m) + ' · 리더십 ' + m.a[10] : '멘토 지정', 'sb-wide', !m && !ps.some(q => q.b < p.b)) :
        '<span class="sb-tr">' + btn('sqEdit:role:' + p.id, tf.role ? roleOf(tf.role).ko : '기본 역할', 'sb-wide') +
        btn('sqEdit:at:' + p.id, tf.at >= 0 && tf.at != null ? attrs(p)[tf.at] + ' · ' + p.a[tf.at] : '균형', 'sb-medium') +
        btn('sqEdit:it:' + p.id, intensity[tf.it == null ? 1 : tf.it], 'sb-short') +
        btn('sqEdit:pos:' + p.id, p.rt && p.rt.pos != null ? POS[p.rt.pos][0] + ' · ' + prof(p, p.rt.pos) : '새 포지션', 'sb-medium', !p.m) + '</span>') + '</div>';
  }).join(''));
}
function editTraining(v) {
  const [key, id] = v.split(':'), S = G.S, p = S.P[id], tf = training(p);
  const options = [], add = (x, title, on) => options.push(['sqApply:' + v + ':' + x, title, on ? 'on' : '']);
  if (key !== 'it') add(-1, '지정 해제');
  if (key === 'mn') all(S).filter(q => q.b < p.b).sort(desc(q => q.a[10])).forEach(q => add(q.id, nameOf(q) + ' · 리더십 ' + q.a[10], p.mn === q.id));
  if (key === 'role') {
    const seen = new Set();
    POS.forEach((x, i) => {
      if (prof(p, i) < 10 && !(p.rt && p.rt.pos === i)) return;
      for (const r of rolesAt(i)) if (!seen.has(r.id)) { add(r.id, r.ko, tf.role === r.id); seen.add(r.id); }
    });
  }
  if (key === 'at') attrs(p).forEach((n, i) => add(i, n + ' ' + att(p.a[i]), tf.at === i));
  if (key === 'it') intensity.forEach((n, i) => add(i, n, (tf.it == null ? 1 : tf.it) === i));
  if (key === 'pos') POS.forEach((x, i) => { if (i && prof(p, i) < 20) add(i, x[1] + ' · ' + prof(p, i), p.rt && p.rt.pos === i); });
  menu(nameOf(p) + ' · ' + ({ mn: '멘토', role: '중점 역할', at: '중점 능력', it: '개인 강도', pos: '포지션 훈련' })[key], options);
}
screen('training', '훈련', ['팀 훈련', '개인 훈련', '멘토링'], (S, k) => k ? individual(S, k) : teamTraining(S), {
  sqHard(v) { G.S.tr.int = +v; draw(); },
  sqFocus(v) { dlg('팀 중점 변경', '<p>2군을 포함한 전 선수의 중점 능력을 ' + focus[v][0] + ' 훈련으로 바꿀까요?</p>', btn('close', '취소') + btn('sqBulk:' + v, '전체 적용', 'p')); },
  sqBulk(v) { for (const p of all(G.S)) p.tf = { ...training(p), at: focus[v][p.m ? 1 : 2] }; refresh(); },
  sqPrep(v) {
    const S = G.S;
    if (+v) { S.tr.int = 0; draw(); return toast('팀 훈련 강도를 낮췄다.'); }
    let n = 0;
    S.T.xi.forEach((id, i) => {
      const p = S.P[id];
      if (p && p.c === S.me.club && available(S, p)) { p.tf = { ...training(p), role: S.T.sl[i][2] }; n++; }
    });
    draw(); toast(n + '명에게 역할 훈련을 적용했다.');
  },
  sqEdit: editTraining,
  sqApply(v) {
    const [key, id, x] = v.split(':'), p = G.S.P[id];
    if (key === 'mn') p.mn = +x < 0 ? null : +x;
    else if (key === 'pos') p.rt = +x < 0 ? null : { pos: +x };
    else p.tf = { ...training(p), [key]: key === 'role' ? (x === '-1' ? null : x) : +x };
    refresh();
  }
});

// 비교 대상은 같은 리그의 다른 구단이다.
const meter = (n, v, text, col) => '<div class="rw"><span class="sb-meter">' + n + '</span>' + bar(v, col || heat(v)) + '<b class="n x">' + text + '</b></div>';
const split = (a, b) => '<div class="sb-split grow">' + a + b + '</div>';
function comparison(S, k, ps) {
  const clubs = league(S, my(S).lg).cl;
  const teams = clubs.map(id => ({ id, ps: id === S.me.club ? ps : squad(S, id).filter(p => !p.rs) }));
  const compare = (filter, fn) => {
    const mine = mean(ps.filter(filter), fn), avg = mean(teams.filter(t => t.id !== S.me.club), t => mean(t.ps.filter(filter), fn));
    return { mine, avg, delta: mine - avg };
  };
  if (!k) {
    const rows = ['전체', ...LINEKO].map((name, i) => {
      const scores = teams.map(t => ({ id: t.id, score: mean(t.ps.filter(p => !i || LINE(p.m) === i - 1), p => p.ca) })).sort(desc(t => t.score));
      const score = scores.find(t => t.id === S.me.club).score;
      const ref = mean(scores, t => t.score);
      const rank = 1 + scores.filter(t => t.score > score).length;
      return { name, rank, rating: star(stars(score, ref)), leader: S.C[scores[0].id] };
    });
    return split(section('우리 팀 · 리그 내 전력', rows.map(x =>
      '<div class="rw"><b class="nm">' + x.name + '</b>' + x.rating + '<b class="n x">' + x.rank + '위/' + clubs.length + '</b></div>').join('')),
      section('부문별 전력 1위', rows.map(x => '<button class="rw" data-a="club:' + x.leader.id + '"><span class="sb-meter">' + x.name + '</span>' + crest(x.leader) + '<b class="nm">' + esc(x.leader.n) + '</b>' + ic('right') + '</button>').join('')));
  }
  const list = ATTR.map((n, i) => ({ n, ...compare(p => p.m !== 0, p => p.a[i]) })).sort(desc(x => x.delta));
  return split(...['강점', '약점'].map((n, i) => section('필드 선수 ' + n + ' · 리그 대비', (i ? list.slice().reverse() : list).filter(x => i ? x.delta < 0 : x.delta > 0).map(x =>
    meter(x.n, x.mine * 5, (i ? '' : '+') + x.delta.toFixed(2), i ? '#db7a1f' : '#3f8f4a')).join('') || empty('해당 항목이 없다.'))));
}
screen('report', '팀 리포트', ['전력 비교', '장단점', '포지션 뎁스', '나이 분포', '코치 의견'], (S, k) => {
  const ps = first(S).sort(desc(p => p.ca));
  if (k <= 1) return comparison(S, k, ps);
  if (k === 2) return scroll(label('출전 가능 선수 · 포지션 기량순', '가용 인원 / 선발 자리') + POS.map(([n], i) => {
    const list = ps.filter(p => available(S, p) && prof(p, i) >= 10).sort(desc(p => rateAt(p, i)));
    const need = S.T.sl.filter(x => x[0] === i).length;
    return '<div class="rw"><b class="pos">' + n + '</b>' + list.slice(0, 3).map(p => '<button class="nm" data-a="ps:' + p.id + '">' + nameOf(p) + '</button>').join('') + '<b class="n w ' + (list.length < need ? 're' : list.length === need && need ? 'ye' : 'mu') + '">' + list.length + ' / ' + need + '</b></div>';
  }).join(''));
  if (k === 3) {
    const young = ps.filter(p => age(p, S.day) <= 21).sort(desc(p => p.pa));
    return split(section('평균 ' + mean(ps, p => age(p, S.day)).toFixed(1) + '세', [0, 19, 22, 25, 28, 31, 34].map((lo, i, a) => {
      const hi = a[i + 1] || 100, n = ps.filter(p => age(p, S.day) >= lo && age(p, S.day) < hi).length;
      return meter(!lo ? '18세 이하' : hi === 100 ? '34세 이상' : lo + '–' + (hi - 1) + '세', n * 100 / (ps.length || 1), n + '명', '#2f5a9c');
    }).join('')), section('21세 이하 · 잠재력', young.map(p => row(p, face(p) + player(p) + star(stars(p.pa, level(S, S.me.club))))).join('') || empty('해당 선수가 없다.')));
  }
  const coach = staffOf(S, S.me.club, 0)[0] || staffOf(S, S.me.club, 1)[0];
  return scroll(label(coach ? esc(coach.n.join(' ')) + ' 코치' : '선수 평가', '현재 기량순') + ps.map(p => {
    const view = coachView(S, p);
    return row(p, face(p) + player(p) + '<span class="sb-opinion">' + view.sum + '<small>' + esc([view.pro[0], view.con[0]].filter(Boolean).join(' ')) + '</small></span>');
  }).join(''));
});
screen('dynamics', '다이내믹스', ['분위기', '영향력', '관계', '불만'], (S, k) => {
  const ps = all(S), cap = S.T.cap, avg = mean(ps, p => p.mor);
  if (!k) return split(section('평균 사기 · ' + MORALE[Math.round(avg)], '<div class="rw">최근 성적<span class="grow"></span>' + (my(S).fo.length ? form(my(S).fo) : '–') + '</div>' +
    MORALE.map((n, i) => { const count = ps.filter(p => p.mor === i).length; return meter(n, count * 100 / (ps.length || 1), count + '명', heat(i * 100 / 6)); }).reverse().join('')),
    section('선수별 사기', ps.sort((a, b) => a.mor - b.mor).map(p => row(p, player(p) + marks(S, p) + morale(p))).join('')));
  if (k === 1) {
    // 별도 영향력 수치가 없어 주장 순위와 리더십으로 분류한다.
    const tier = p => cap.includes(p.id) ? 0 : p.a[10] >= 14 ? 1 : p.a[10] >= 10 ? 2 : 3;
    return scroll(['주장단', '높은 영향력', '중간 영향력', '일반 선수'].map((n, i) => label(n, '리더십') +
      (ps.filter(p => tier(p) === i).sort(i ? desc(p => p.a[10]) : (a, b) => cap.indexOf(a.id) - cap.indexOf(b.id)).map(p => row(p, player(p) + '<span class="nm">' + STATUS[p.st] + '</span>' + morale(p) + att(p.a[10]))).join('') || (i ? empty('해당 선수가 없다.') : btn('go:tactics', '전술에서 주장 지정')))).join(''));
  }
  if (k === 2) return split(section('멘토와 멘티', ps.filter(p => mentor(S, p)).map(p => row(p, player(mentor(S, p)) + ic('right') + player(p))).join('') || empty('멘토를 지정한 선수가 없다.')),
    section('출전 시간 약속', ps.filter(p => p.pm).map(p => row(p, player(p) + dstr(p.pm) + '까지')).join('') || empty('진행 중인 약속이 없다.')));
  return scroll(label('면담이 필요한 선수') + (ps.filter(p => p.un || p.wt).map(p => row(p, face(p) + player(p) + morale(p) + '<span class="nm re">' + esc(p.un || '이적 요청') + '</span>' + ic('right'))).join('') || empty('불만을 제기한 선수가 없다.')));
}, { sqMentor() { G.ui.sq_training = 2; go('training'); } }, () => [['go:tactics', '전술'], ['sqMentor', '멘토링'], ['go:squad', '선수단']]);

// 부상 이벤트에서 쓰는 가중치다. 확률로 표시하지 않는다.
const risk = p => 1 + p.hi * .2 + (100 - p.cond) * .06;
screen('medical', '의무실', ['부상 선수', '부상 위험', '부상 기록'], (S, k) => {
  const ps = all(S);
  if (!k) {
    const hurt = ps.filter(p => p.inj).sort((a, b) => a.inj.d - b.inj.d);
    return scroll(label('치료 중 ' + hurt.length + '명', '예상 복귀일') + (hurt.map(p => '<div class="rw"><button class="sb-name" data-a="ps:' + p.id + '">' + face(p) + player(p) + '</button><span class="nm">' + esc(p.inj.n) + '<small class="or">' + (p.inj.d - S.day) + '일 뒤 복귀</small></span>' + btn('sqHeal:' + p.id, md + SHOP.cost.heal) + '</div>').join('') || empty('치료 중인 선수가 없다.')));
  }
  if (k === 1) return scroll(label('몸 상태와 부상 성향에 따른 상대 위험', '몸 상태 · 위험도') + ps.filter(p => !p.inj).sort(desc(risk)).map(p => {
    const v = risk(p), col = v >= 5 ? 're' : v >= 3.5 ? 'or' : 'gr';
    return row(p, face(p) + player(p) + bar((v - 1) * 10, col === 'gr' ? '#3f8f4a' : col === 'or' ? '#db7a1f' : '#c8402f') + condition(p) + '<b class="n x ' + col + '">' + (v >= 5 ? '높음' : v >= 3.5 ? '보통' : '낮음') + '</b>');
  }).join(''));
  const history = [];
  for (const p of ps) for (const [d, n, length] of p.ij || []) history.push({ p, d, n, length });
  return scroll(label('최근 부상 기록', '진단 기간') + (history.sort(desc(x => x.d)).map(x => row(x.p, '<span class="mu">' + dfull(x.d) + '</span>' + player(x.p) + '<span class="nm">' + esc(x.n) + '</span>' + x.length + '일')).join('') || empty('부상 기록이 없다.')));
}, {
  sqHeal(v) { const p = G.S.P[v]; if (!p || !p.inj) return; offer({ t: '바로 복귀', b: esc(full(p)) + ' 선수가 특별 치료를 받고 오늘부터 뜁니다. 몸 상태는 85%에서 시작합니다.', n: SHOP.cost.heal, item: 'heal', f() { p.inj = null; p.cond = 85; draw(); toast('부상에서 돌아왔습니다.'); } }); },
  sqRest() { offer({ t: '선수단 체력 회복', b: '선수단 모두의 몸 상태를 100%로 되돌립니다.', n: SHOP.cost.rest, item: 'rest', ad: 1, f() { all(G.S).forEach(p => { if (!p.inj) p.cond = 100; }); draw(); toast('선수단이 다시 가뿐해졌습니다.'); } }); }
}, () => [['sqRest', '체력 회복', 'ac'], ['go:training', '훈련 강도'], ['go:staff', '스태프']]);
screen('reserves', '2군 · 유망주', ['2군', '21세 이하', '1군'], (S, k) => {
  const ref = level(S, S.me.club), ps = all(S).filter(p => !k ? p.rs : k === 1 ? age(p, S.day) <= 21 : !p.rs).sort(desc(p => p.pa));
  return scroll(label(ps.length + '명 · 잠재력순', '기량 / 잠재력') + (ps.map(p => '<div class="rw"><button class="sb-name" data-a="ps:' + p.id + '">' + face(p) + player(p) + '</button><span class="n w">' + age(p, S.day) + '세</span><span class="nm">' + (p.rs ? '2군' : '1군') + ' · ' + STATUS[p.st] + '</span>' + star(stars(p.ca, ref)) + star(stars(p.pa, ref)) + btn('sqMove:' + p.id, p.rs ? '승격' : '강등', p.rs ? 'on' : '') + '</div>').join('') || empty(k ? '해당 선수가 없다.' : '2군 선수가 없다. 1군 탭에서 선수를 이동할 수 있다.')));
}, {
  sqMove(v) {
    const S = G.S, p = S.P[v];
    if (p.rs) { delete p.rs; toast('1군으로 승격했다.'); }
    else {
      p.rs = 1;
      for (const T of new Set([S.T, ...S.TS])) {
        T.xi = T.xi.map(id => id === p.id ? -1 : id);
        T.be = T.be.filter(id => id !== p.id);
        T.cap = T.cap.filter(id => id !== p.id);
        for (const k of Object.keys(T.sp)) T.sp[k] = T.sp[k].filter(id => id !== p.id);
      }
      toast('2군으로 이동했다.');
    }
    draw();
  }
}, () => [['go:training', '훈련'], ['go:squad', '1군 선수단']]);
