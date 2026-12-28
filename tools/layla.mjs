// CRILAYLA sıxıcı (optimal parsinq). Nəticə dəqiq `target` ölçüsünə doldurulur
export function pack(src, target) {
  const n = src.length - 256, end = src.length - 1, at = (p) => src[end - p] // p: sondan məsafə
  const W = [2, 3, 5, 8], bitsOf = (len) => { let l = len - 3, c = 14; for (const w of W) { c += w; if (l < (1 << w) - 1) return c; l -= (1 << w) - 1 } while (true) { c += 8; if (l < 255) return c; l -= 255 } }
  const head = new Map(), prev = new Int32Array(n + 1).fill(-1), best = new Array(n)
  for (let p = 0; p < n; p++) {
    best[p] = []; if (p + 2 >= n) continue
    const k = at(p) | at(p + 1) << 8 | at(p + 2) << 16; let q = head.get(k) ?? -1, tries = 0, bl = 2
    prev[p] = q; head.set(k, p)
    for (; q >= 0 && p - q <= 8194 && tries < 3000; q = prev[q], tries++) {
      const d = p - q; if (d < 3) continue
      let l = 3; while (p + l < n && at(q + l) === at(p + l)) l++
      if (l > bl) { bl = l; best[p].push([l, d]) }
    }
  }
  const cost = new Float64Array(n + 1), cl = new Int32Array(n), cd = new Int32Array(n)
  for (let p = n - 1; p >= 0; p--) { cost[p] = cost[p + 1] + 9; cl[p] = 1; let from = 3; for (const [l, d] of best[p]) { for (let x = from; x <= l; x++) { const c = cost[p + x] + bitsOf(x); if (c < cost[p]) { cost[p] = c; cl[p] = x; cd[p] = d } } from = l + 1 } }
  const bits = []; const put = (v, k) => { for (let i = k - 1; i >= 0; i--) bits.push((v >> i) & 1) }
  for (let p = 0; p < n; p += cl[p]) {
    if (cl[p] === 1) { put(0, 1); put(at(p), 8); continue }
    put(1, 1); put(cd[p] - 3, 13); let l = cl[p] - 3, done = false
    for (const w of W) { const m = (1 << w) - 1, v = Math.min(l, m); put(v, w); l -= v; if (v < m) { done = true; break } }
    while (!done) { const v = Math.min(l, 255); put(v, 8); l -= v; done = v < 255 }
  }
  while (bits.length % 8) bits.push(0)
  const need = bits.length / 8, cs = target - 272; if (need > cs) return { need: need + 272 }
  const o = Buffer.alloc(target); o.write('CRILAYLA'); o.writeUInt32LE(n, 8); o.writeUInt32LE(cs, 12)
  for (let i = 0; i < need; i++) { let v = 0; for (let j = 0; j < 8; j++) v = v << 1 | bits[i * 8 + j]; o[16 + cs - 1 - i] = v }
  src.copy(o, 16 + cs, 0, 256); return { need: need + 272, buf: o }
}
