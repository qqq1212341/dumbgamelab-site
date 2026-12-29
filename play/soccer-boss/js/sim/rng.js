// 저장되는 난수. 상태 하나(S.rng)만 이어 쓰므로 같은 저장에서 같은 결과가 나온다.
export function maker(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.state = () => a; f.set = v => { a = v >>> 0; };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  f.g = (m, s) => { let u = 0; while (!u) u = f(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185 * f()); };
  f.pois = l => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= f(); } while (p > L); return k - 1; };
  f.wpick = (arr, w) => { let s = 0; for (const x of arr) s += w(x); let r = f() * s; for (const x of arr) { r -= w(x); if (r <= 0) return x; } return arr[arr.length - 1]; };
  return f;
}
export const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
