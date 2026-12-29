// 저장 칸(IndexedDB). 요약은 따로 두어 불러오기 목록을 빨리 그린다.
const open = () => new Promise((ok, no) => { const q = indexedDB.open('soccerboss', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
let db = null;
const run = async (mode, f) => { db = db || await open(); return new Promise((ok, no) => { const t = db.transaction('s', mode), q = f(t.objectStore('s')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
export const SLOTS = ['a', 'b', 'c'];
export async function put(k, S) { const o = JSON.stringify(S, (n, v) => n === '_pend' ? undefined : v), c = S.C[S.me.club]; const h = { n: S.me.n, face: S.me.face, club: c ? c.n : '무직', cr: c ? c.cr : null, day: S.day, sn: S.sn, at: Date.now() }; await run('readwrite', s => { s.put(o, k); return s.put(h, k + '.h'); }); }
export async function get(k) { const o = await run('readonly', s => s.get(k)); return o ? JSON.parse(o) : null; }
export async function list() { const o = []; for (const k of SLOTS) o.push([k, await run('readonly', s => s.get(k + '.h'))]); return o; }
export const del = k => run('readwrite', s => { s.delete(k); return s.delete(k + '.h'); });
export const opt = { get() { try { return JSON.parse(localStorage.getItem('sb.opt')) || {}; } catch (e) { return {}; } }, set(o) { try { localStorage.setItem('sb.opt', JSON.stringify(o)); } catch (e) { /* 저장 못 하면 이번 판만 */ } } };
