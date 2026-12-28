// Üz/saç teksturaları: xüsusi üz nömrəsi f -> üz #1561+f, saç #4028+f
import { writeFileSync } from 'node:fs'
import { deflateSync, inflateSync, crc32 } from 'node:zlib'
import { openCpk } from './cpk.mjs'
const c = openCpk('original/pes2013.iso', 129328), M = new Map(c.files.map((f) => [f.id, f]))
export const load = (id) => inflateSync(c.raw(M.get(id)).subarray(32))
export const parts = (d) => { const n = d.readUInt32LE(0); return Array.from({ length: n }, (_, k) => d.readUInt32LE(8 + 4 * k)) }
export function dxt1(d, o, w, h) {
  const px = Buffer.alloc(w * h * 4), rgb = (v) => [(v >> 11) * 255 / 31 | 0, ((v >> 5) & 63) * 255 / 63 | 0, (v & 31) * 255 / 31 | 0]
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4, o += 8) {
    const a = d.readUInt16LE(o + 4), b = d.readUInt16LE(o + 6), A = rgb(a), B = rgb(b)
    const C = a > b ? [A, B, A.map((v, i) => (2 * v + B[i]) / 3 | 0), A.map((v, i) => (v + 2 * B[i]) / 3 | 0)] : [A, B, A.map((v, i) => (v + B[i]) >> 1), [0, 0, 0]]
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const k = C[(d[o + j] >> (2 * i)) & 3], q = ((y + j) * w + x + i) * 4; px[q] = k[0]; px[q + 1] = k[1]; px[q + 2] = k[2]; px[q + 3] = 255 }
  }
  return { w, h, px }
}
export function tex(d, o, swz = true) {
  const pix = o + d.readUInt16LE(o + 16), clut = o + d.readUInt16LE(o + 18), w = d.readUInt16LE(o + 20), h = d.readUInt16LE(o + 22), px = Buffer.alloc(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = swz ? ((y >> 3) * (w >> 4) + (x >> 4)) * 128 + (y & 7) * 16 + (x & 15) : y * w + x
    d.copy(px, (y * w + x) * 4, clut + d[pix + s] * 4, clut + d[pix + s] * 4 + 4)
  }
  return { w, h, px }
}
export function png(file, w, h, px) {
  const ch = (t, b) => { const x = Buffer.concat([Buffer.from(t), b]), l = Buffer.alloc(4), k = Buffer.alloc(4); l.writeUInt32BE(b.length); k.writeUInt32BE(crc32(x) >>> 0); return Buffer.concat([l, x, k]) }
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w); hd.writeUInt32BE(h, 4); hd.set([8, 6], 8)
  const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) px.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4)
  writeFileSync(file, Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), ch('IHDR', hd), ch('IDAT', deflateSync(raw)), ch('IEND', Buffer.alloc(0))]))
}
export function sheet(file, tiles, cols, s = 128) {
  const W = cols * s, H = Math.ceil(tiles.length / cols) * s, px = Buffer.alloc(W * H * 4, 255)
  tiles.forEach((t, k) => { if (!t) return; for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const a = ((y * t.h / s | 0) * t.w + (x * t.w / s | 0)) * 4, b = (((k / cols | 0) * s + y) * W + (k % cols) * s + x) * 4, al = t.px[a + 3] / 255; for (let i = 0; i < 3; i++) px[b + i] = t.px[a + i] * al + [255, 90, 255][i] * (1 - al) } })
  png(file, W, H, px)
}
