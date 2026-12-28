"use strict";
/* 더빙 파티 — 큰·긴 영상에서 고른 구간의 소리만 꺼낸다. 파일을 통째로 메모리에 올리지 않고 목차(moov)와 그 구간의 소리 조각만 읽는다.
 * 폰 영상(mp4·mov)의 AAC 만 안다 — 그 밖(다른 코덱·조각난 mp4)은 null 을 돌려주고 my-media.js 가 한 번 돌려 받아 적는다.
 * 왜: 40MB 넘는 영상은 고른 구간을 실시간으로 다시 담느라 «다음»을 누르고 15초를 기다렸다(폰 1080p 는 20초면 40MB). */
const MyMp4 = (() => {
  const bytes = async (file, a, n) => new DataView(await file.slice(a, a + n).arrayBuffer());
  const name = (d, at) => String.fromCharCode(d.getUint8(at), d.getUint8(at + 1), d.getUint8(at + 2), d.getUint8(at + 3));

  /** 맨 바깥 칸을 건너뛰며 목차를 찾는다 */
  async function moov(file) {
    for (let at = 0, k = 0; at + 16 <= file.size && k < 64; k++) {
      const d = await bytes(file, at, 16);
      let size = d.getUint32(0);
      if (size === 1) size = d.getUint32(8) * 4294967296 + d.getUint32(12); else if (!size) size = file.size - at;
      if (size < 8) return null;
      if (name(d, 4) === "moov") return size < 32e6 ? bytes(file, at, size) : null;
      at += size;
    }
    return null;
  }
  /** 칸 [a, b) 안의 자식 — 이름 → [내용 시작, 끝] */
  function kids(d, a, b) {
    const out = [];
    while (a + 8 <= b) { const n = d.getUint32(a); if (n < 8 || a + n > b) break; out.push([name(d, a + 4), a + 8, a + n]); a += n; }
    return out;
  }
  const dig = (d, box, ...path) => path.reduce((at, n) => at && (kids(d, at[1], at[2]).find((k) => k[0] === n) || null), box);

  /** 소리 길 → { rate, ch, freq, sizes, times, spots } */
  function track(d, trak) {
    const mdia = dig(d, trak, "mdia"), hdlr = dig(d, mdia, "hdlr"), mdhd = dig(d, mdia, "mdhd"), stbl = dig(d, mdia, "minf", "stbl");
    if (!hdlr || name(d, hdlr[1] + 8) !== "soun" || !mdhd || !stbl) return null;
    const scale = d.getUint32(mdhd[1] + (d.getUint8(mdhd[1]) ? 20 : 12)), at = (n) => { const k = dig(d, stbl, n); return k ? k[1] : 0; };
    const stsd = dig(d, stbl, "stsd"), stts = at("stts"), stsc = at("stsc"), stsz = at("stsz"), co = at("stco") || at("co64"), wide = !at("stco");
    if (!stsd || !stts || !stsc || !stsz || !co || name(d, stsd[1] + 12) !== "mp4a") return null;
    /* AAC 설정 두 바이트 — esds 안의 꼬리표 5 */
    let p = stsd[1];
    while (p + 4 < stsd[2] && name(d, p) !== "esds") p++;
    if (p + 4 >= stsd[2]) return null;
    p += 8;
    const step = () => { const tag = d.getUint8(p++); let c; do c = d.getUint8(p++); while (c & 128); return tag; };
    if (step() !== 3) return null;
    p += 3;
    if (step() !== 4) return null;
    p += 13;
    if (step() !== 5) return null;
    const conf = d.getUint16(p), kind = conf >> 11, freq = (conf >> 7) & 15, ch = (conf >> 3) & 15;
    if (kind !== 2 || freq > 12 || !ch) return null;
    const n = d.getUint32(stsz + 8), same = d.getUint32(stsz + 4), sizes = new Uint32Array(n), times = new Float64Array(n + 1), spots = new Float64Array(n);
    if (!n) return null;
    for (let i = 0; i < n; i++) sizes[i] = same || d.getUint32(stsz + 12 + i * 4);
    for (let e = 0, i = 0, t = 0, m = d.getUint32(stts + 4); e < m; e++) { const c = d.getUint32(stts + 8 + e * 8), dt = d.getUint32(stts + 12 + e * 8); for (let k = 0; k < c && i < n; k++) { times[i++] = t / scale; t += dt; times[i] = t / scale; } }
    const chunks = d.getUint32(co + 4), rows = d.getUint32(stsc + 4);
    for (let e = 0, i = 0; e < rows; e++) {
      const first = d.getUint32(stsc + 8 + e * 12), per = d.getUint32(stsc + 12 + e * 12), stop = e + 1 < rows ? d.getUint32(stsc + 20 + e * 12) : chunks + 1;
      for (let c = first; c < stop; c++) {
        let o = wide ? d.getUint32(co + 8 + (c - 1) * 8) * 4294967296 + d.getUint32(co + 12 + (c - 1) * 8) : d.getUint32(co + 8 + (c - 1) * 4);
        for (let k = 0; k < per && i < n; k++) { spots[i] = o; o += sizes[i++]; }
      }
    }
    /* 앞을 잘라 시작하는 표시(edts) — 소리 0초가 화면 0초가 아닐 수 있다 */
    const elst = dig(d, trak, "edts", "elst");
    let skip = 0;
    if (elst) {
      const v = d.getUint8(elst[1]), m = d.getUint32(elst[1] + 4);
      for (let e = 0, q = elst[1] + 8; e < m; e++, q += v ? 20 : 12) { const t = v ? d.getInt32(q + 8) * 4294967296 + d.getUint32(q + 12) : d.getInt32(q + 4); if (t >= 0) { skip = t / scale; break; } }
    }
    return { freq, ch, sizes, times, spots, skip, n };
  }

  /** 구간의 소리 → { pcm, rate } · 소리 길이 없으면 { pcm: null } · 모르는 꼴이면 null */
  async function sound(file, from, len) {
    try {
      const d = await moov(file);
      if (!d) return null;
      const all = kids(d, 8, d.byteLength), traks = all.filter((k) => k[0] === "trak");
      if (!traks.length || all.some((k) => k[0] === "mvex")) return null;
      const audio = traks.filter((k) => { const h = dig(d, k, "mdia", "hdlr"); return h && name(d, h[1] + 8) === "soun"; });
      if (!audio.length) return { pcm: null, rate: 48000 };
      const t = track(d, audio[0]);
      if (!t) return null;
      /* 앞 조각 둘을 더 읽는다 — AAC 는 앞 조각이 있어야 제 소리가 난다 */
      const a0 = from + t.skip, b0 = a0 + len;
      let a = 0;
      while (a + 1 < t.n && t.times[a + 1] <= a0) a++;
      a = Math.max(0, a - 2);
      let b = a;
      while (b < t.n && t.times[b] < b0) b++;
      if (b - a < 4) return { pcm: null, rate: 48000 };
      let total = 0;
      for (let i = a; i < b; i++) total += t.sizes[i] + 7;
      const out = new Uint8Array(total);
      for (let i = a, w = 0; i < b;) {
        let j = i + 1;   // 붙어 있는 조각은 한 번에 읽는다
        while (j < b && t.spots[j] === t.spots[j - 1] + t.sizes[j - 1]) j++;
        const lump = new Uint8Array(await file.slice(t.spots[i], t.spots[j - 1] + t.sizes[j - 1]).arrayBuffer());
        for (let r = 0; i < j; i++) {
          const n = t.sizes[i] + 7;   // ADTS 머리 7바이트
          out.set([0xFF, 0xF1, 64 | (t.freq << 2) | (t.ch >> 2), ((t.ch & 3) << 6) | (n >> 11), (n >> 3) & 255, ((n & 7) << 5) | 31, 0xFC], w);
          out.set(lump.subarray(r, r + t.sizes[i]), w + 7);
          r += t.sizes[i]; w += n;
        }
      }
      const heard = await AudioKit.decodeBlob(new Blob([out], { type: "audio/aac" }));
      if (!heard) return null;
      return { pcm: MyMedia.mono(heard, a0 - t.times[a], len), rate: heard.sampleRate };
    } catch (e) { return null; }
  }
  return { sound };
})();
