// node tools/render-face.mjs <çıxış.png> <üz[:saç]> ...   (öndən, 3/4, yandan)
import { load, parts, dxt1, tex, sheet } from './faces.mjs'
export function mesh(d, base, end) {
  const out = []
  for (let B = base + d.readUInt32LE(base + 0x24), k = d.readUInt32LE(base + 0x20); k-- && B + 0x60 < end; B += d.readUInt32LE(B)) {
    const vo = d.readUInt32LE(B + 8), io = d.readUInt32LE(B + 12), n = d.readUInt32LE(B + 16), nv = d.readUInt16LE(B + 0x5c), stride = d.readUInt16LE(B + 0x5e), prim = []
    let sum = 0; for (let q = B + 0x90; q < B + vo; q += 4) { const v = d.readUInt32LE(q); if (v >>> 24 === 4) { prim.push([(v >> 16) & 7, v & 0xffff]); sum += v & 0xffff } }
    out.push({ B: B - base, mat: d.readUInt32LE(B + 0x34), n, sum, nv, stride, vs: B + vo, idx: Array.from({ length: n }, (_, i) => io ? d.readUInt16LE(B + io + 2 * i) : i), prim })
  }
  return out
}
export function tris(d, ms, pick) {
  const r = []
  for (const m of ms) {
    const T = pick(m.mat); if (!T) continue
    const V = (i) => { const o = m.vs + i * m.stride; return [d.readInt16LE(o + 8), d.readInt16LE(o + 10), d.readInt16LE(o + 12), (d.readUInt16LE(o) - 32768) / 32768, (d.readUInt16LE(o + 2) - 32768) / 32768, d.readInt8(o + 4), d.readInt8(o + 5), d.readInt8(o + 6)] }
    let k = 0
    for (const [t, c] of m.prim) { for (let i = 0; i + 2 < c; i += t === 4 ? 1 : 3) { const a = [m.idx[k + i], m.idx[k + i + 1], m.idx[k + i + 2]]; if (new Set(a).size === 3) r.push({ v: a.map(V), T }) } k += c }
  }
  return r
}
export function render(ts, ang, b, S = 256) {
  const px = Buffer.alloc(S * S * 4, 190), z = new Float32Array(S * S).fill(-1e9), ca = Math.cos(ang), sa = Math.sin(ang)
  for (const pass of [0, 1]) for (const { v, T } of ts) {
    const p = v.map(([x, y, w, u, t, nx, ny, nz]) => [S / 2 + (x * ca + w * sa - b.cx * ca - b.cz * sa) * b.s, S / 2 + (y - b.cy) * b.s * b.up, -x * sa + w * ca, u, t, Math.abs(-nx * sa + nz * ca) / 127])
    const [A, B, C] = p, D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (!D) continue
    for (let y = Math.max(0, Math.min(A[1], B[1], C[1]) | 0); y <= Math.min(S - 1, Math.max(A[1], B[1], C[1])); y++) for (let x = Math.max(0, Math.min(A[0], B[0], C[0]) | 0); x <= Math.min(S - 1, Math.max(A[0], B[0], C[0])); x++) {
      const g = ((x - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (y - A[1])) / D, h = ((B[0] - A[0]) * (y - A[1]) - (x - A[0]) * (B[1] - A[1])) / D, f = 1 - g - h; if (g < 0 || h < 0 || f < 0) continue
      const I = (i) => f * A[i] + g * B[i] + h * C[i], Z = I(2) * b.front, q = y * S + x; if (Z < z[q] - (pass ? 3 : 0)) continue
      const wr = (a, n) => Math.min(n - 1, Math.max(0, Math.floor((a - Math.floor(a)) * n))), o = (wr(I(4), T.h) * T.w + wr(I(3), T.w)) * 4, al = T.px[o + 3] / 255
      if (pass ? al > .95 || al < .03 : al <= .95) continue
      const l = .65 + .4 * I(5); for (let i = 0; i < 3; i++) px[q * 4 + i] = Math.min(255, T.px[o + i] * l * al + px[q * 4 + i] * (1 - al)); px[q * 4 + 3] = 255; z[q] = Math.max(z[q], Z)
    }
  }
  for (let i = 3; i < px.length; i += 4) px[i] = 255
  return { w: S, h: S, px }
}
export function head(f, h = f) {
  const d = load(1560 + f), e = load(4027 + h), q = parts(d), r = parts(e), F = dxt1(d, q[1], 128, 128), G = tex(e, r[1])
  return { face: tris(d, mesh(d, q[0], q[1]), () => F), hair: tris(e, mesh(e, r[0], r[1]), (m) => m ? G : F), fm: mesh(d, q[0], q[1]), hm: mesh(e, r[0], r[1]) }
}
if (process.argv[1].endsWith('render-face.mjs')) {
  const [out, ...ids] = process.argv.slice(2), tiles = []
  for (const s of ids) {
    const [f, h] = s.split(':').map(Number), H = head(f, h || f), all = [...H.face, ...H.hair]
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const t of all) for (const v of t.v) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], v[i]); hi[i] = Math.max(hi[i], v[i]) }
    console.log(s, 'face', H.face.length, 'hair', H.hair.length, 'lo', lo, 'hi', hi, 'strides', [...H.fm, ...H.hm].map((m) => m.mat + '/' + m.nv + (m.sum === m.n && m.stride === 14 ? '' : '!')).join())
    const b = { cx: (lo[0] + hi[0]) / 2, cy: (lo[1] + hi[1]) / 2, cz: (lo[2] + hi[2]) / 2, s: 235 / Math.max(hi[1] - lo[1], hi[2] - lo[2]), up: Number(process.env.UP ?? 1), front: Number(process.env.FRONT ?? 1) }
    for (const a of [0, .7, 1.57]) tiles.push(render(all, a, b))
  }
  sheet(out, tiles, 6, 256)
}
