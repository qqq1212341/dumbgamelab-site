// 친구 이름 적는 창. 폰을 세로로 쥐어도 글자판과 같은 방향이 되게 돌려 그리는 판(#app) 밖에 띄운다
import { esc } from './core.js';
export function askNames(v, done) {
  const o = document.createElement('div'); o.className = 'nms'; o.innerHTML = '<form><h2>친구 이름 넣기</h2><p>뽑은 선수가 친구 이름으로 뜁니다. 쉼표나 띄어쓰기로 나눠 열한 명까지 적으세요. 이름은 이 기기에만 저장됩니다.</p><textarea class="ph-no-capture" rows="3" maxlength="120" placeholder="민수, 지훈, 태영" autocomplete="off" autocapitalize="off" spellcheck="false">' + esc(v) + '</textarea><div><button type="button">취소</button><button type="submit">이 이름으로 뛰기</button></div></form>';
  const end = () => { removeEventListener('keydown', k, true); o.remove(); }, k = e => { if (e.key === 'Escape') { e.stopPropagation(); end(); } }, t = o.querySelector('textarea');
  o.addEventListener('click', e => { if (e.target === o || e.target.type === 'button') end(); }); o.firstChild.addEventListener('submit', e => { e.preventDefault(); const x = t.value; end(); done(x); }); addEventListener('keydown', k, true); document.body.appendChild(o); t.focus();
}
