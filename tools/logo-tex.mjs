// generic decoder for 94728529 textures: 4bpp(4) / 8bpp(5) / DXT1(8)
import { dxt1 } from './faces.mjs'
export const MAGIC = Buffer.from('94728529', 'hex')
export function decode(d, o) {
  const fmt = d[o + 25], w = d.readUInt16LE(o + 20), h = d.readUInt16LE(o + 22), pix = o + d.readUInt16LE(o + 16), clut = o + d.readUInt16LE(o + 18), swz = d[o + 24]
  if (fmt === 8) return dxt1(d, pix, w, h)
  if (fmt !== 4 && fmt !== 5) return null
  const px = Buffer.alloc(w * h * 4), bw = fmt === 4 ? w / 2 : w, rows = Math.max(1, bw >> 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const bx = fmt === 4 ? x >> 1 : x, s = ((y >> 3) * rows + (bx >> 4)) * 128 + (y & 7) * 16 + (bx & 15), v = d[pix + s] ?? 0, i = fmt === 4 ? (x & 1 ? v >> 4 : v & 15) : v
    if (clut + i * 4 + 4 <= d.length) d.copy(px, (y * w + x) * 4, clut + i * 4, clut + i * 4 + 4)
  }
  return { w, h, px, fmt }
}
export function find(d) { const r = []; for (let p = d.indexOf(MAGIC); p >= 0; p = d.indexOf(MAGIC, p + 4)) r.push(p); return r }
