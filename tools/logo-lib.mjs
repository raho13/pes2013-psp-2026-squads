// PES 2013 PSP texture codec (the "94 72 85 29" texture block used by every UI emblem, kit preview,
// league logo, kit and face texture) + in-place replacement inside the language UI archives.
//
// Texture block (all little endian, offsets relative to the block start `at`):
//   +0  u32 magic 0x29857294 ("94 72 85 29")      +4  u32 1
//   +8  u32 total block size                      +12 u32 texture id (unique per texture)
//   +16 u16 pixel offset                          +18 u16 palette offset (0x40)
//   +20 u16 width                                 +22 u16 height
//   +24 u8  buffer width (pixels, 0 = 256+)       +25 u8  format: 4 = 4bpp CLUT, 5 = 8bpp CLUT, 8 = DXT1
//   +26 u8  log2(width)                           +27 u8  log2(height)
//   palette: RGBA8888, alpha 0xFF = opaque, 16 or 256 entries
//   pixels: PSP swizzle, 16-byte x 8-row blocks; 4bpp low nibble = left pixel
import { deflateSync, inflateSync } from 'node:zlib'

const MAGIC = 0x29857294
const fmtOf = (d, at) => d[at + 25]
const swz = (x, y, strideBytes) => ((y >> 3) * (strideBytes >> 4) + (x >> 4)) * 128 + (y & 7) * 16 + (x & 15)

export function texInfo(d, at = 0) {
  if (d.readUInt32LE(at) !== MAGIC) throw new Error('not a texture block at ' + at)
  const w = d.readUInt16LE(at + 20), h = d.readUInt16LE(at + 22), fmt = fmtOf(d, at)
  const bpp = fmt === 4 ? 4 : fmt === 5 ? 8 : fmt === 8 ? 4 : 0
  return { w, h, fmt, bpp, size: d.readUInt32LE(at + 8), id: d.readUInt32LE(at + 12),
    pix: at + d.readUInt16LE(at + 16), clut: at + d.readUInt16LE(at + 18), colors: fmt === 4 ? 16 : 256,
    stride: Math.max(16, (w * (fmt === 4 ? 4 : 8)) >> 3) }
}

// -> { w, h, fmt, rgba: Buffer(w*h*4) }   (CLUT formats only)
export function decodeLogo(d, at = 0) {
  const t = texInfo(d, at)
  if (t.fmt !== 4 && t.fmt !== 5) throw new Error('decodeLogo: format ' + t.fmt + ' not CLUT')
  const rgba = Buffer.alloc(t.w * t.h * 4)
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) {
    const bx = t.fmt === 4 ? x >> 1 : x, v = d[t.pix + swz(bx, y, t.stride)]
    const i = t.fmt === 4 ? (x & 1 ? v >> 4 : v & 15) : v
    d.copy(rgba, (y * t.w + x) * 4, t.clut + i * 4, t.clut + i * 4 + 4)
  }
  return { w: t.w, h: t.h, fmt: t.fmt, rgba }
}

// box-filter / nearest resample of RGBA (alpha-weighted colours)
export function resize(src, sw, sh, w, h) {
  if (sw === w && sh === h) return Buffer.from(src)
  const out = Buffer.alloc(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.floor(x * sw / w), x1 = Math.max(x0 + 1, Math.floor((x + 1) * sw / w))
    const y0 = Math.floor(y * sh / h), y1 = Math.max(y0 + 1, Math.floor((y + 1) * sh / h))
    let r = 0, g = 0, b = 0, a = 0, n = 0
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
      const p = (yy * sw + xx) * 4, al = src[p + 3]; r += src[p] * al; g += src[p + 1] * al; b += src[p + 2] * al; a += al; n++
    }
    const q = (y * w + x) * 4
    if (a) { out[q] = Math.round(r / a); out[q + 1] = Math.round(g / a); out[q + 2] = Math.round(b / a) }
    out[q + 3] = Math.round(a / n)
  }
  return out
}

// median cut on RGBA -> palette (array of [r,g,b,a]); fully transparent pixels share one entry
export function quantize(rgba, k) {
  const hist = new Map()
  for (let i = 0; i < rgba.length; i += 4) {
    const a = rgba[i + 3], key = a === 0 ? 0 : (rgba[i] << 24 | rgba[i + 1] << 16 | rgba[i + 2] << 8 | a) >>> 0
    hist.set(key, (hist.get(key) ?? 0) + 1)
  }
  const transparent = hist.has(0); hist.delete(0)
  const cols = [...hist].map(([v, n]) => [v >>> 24, v >> 16 & 255, v >> 8 & 255, v & 255, n])
  const want = k - (transparent ? 1 : 0), boxes = cols.length ? [cols] : []
  const range = (b, c) => { let lo = 255, hi = 0; for (const p of b) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c] } return hi - lo }
  while (boxes.length < want) {
    let bi = -1, bc = 0, bs = -1
    boxes.forEach((b, i) => { if (b.length < 2) return; for (let c = 0; c < 4; c++) { const s = range(b, c) * Math.sqrt(b.reduce((t, p) => t + p[4], 0)); if (s > bs) { bs = s; bi = i; bc = c } } })
    if (bi < 0 || bs <= 0) break
    const b = boxes[bi].sort((p, q) => p[bc] - q[bc]), tot = b.reduce((t, p) => t + p[4], 0)
    let acc = 0, cut = 1; for (let i = 0; i < b.length - 1; i++) { acc += b[i][4]; if (acc * 2 >= tot) { cut = i + 1; break } }
    boxes.splice(bi, 1, b.slice(0, cut), b.slice(cut))
  }
  const pal = boxes.map((b) => { const t = b.reduce((s, p) => s + p[4], 0); return [0, 1, 2, 3].map((c) => Math.round(b.reduce((s, p) => s + p[c] * p[4], 0) / t)) })
  if (transparent) pal.unshift([0, 0, 0, 0])
  while (pal.length < k) pal.push([0, 0, 0, 0])
  return pal
}

const nearest = (pal, r, g, b, a) => {
  let bi = 0, bd = Infinity
  for (let i = 0; i < pal.length; i++) {
    const p = pal[i], da = p[3] - a, w = (a + p[3]) / 510
    const d = (p[0] - r) ** 2 * w + (p[1] - g) ** 2 * w + (p[2] - b) ** 2 * w + 2 * da * da
    if (d < bd) { bd = d; bi = i }
  }
  return bi
}

// Re-encode a texture block in place (same size, format, dimensions, header, id).
// rgba: source RGBA w*h (any size; resized to the slot). original: Buffer holding the block; at: block offset.
// Returns a new Buffer (copy of `original` with palette and pixels replaced).
export function encodeLogo(rgba, w, h, original, at = 0, colors) {
  const t = texInfo(original, at)
  if (t.fmt !== 4 && t.fmt !== 5) throw new Error('encodeLogo: format ' + t.fmt + ' not CLUT')
  const src = resize(rgba, w, h, t.w, t.h), pal = quantize(src, Math.min(colors ?? t.colors, t.colors)), out = Buffer.from(original)
  pal.forEach((p, i) => out.set(p, t.clut + i * 4))
  const cache = new Map()
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) {
    const q = (y * t.w + x) * 4, a = src[q + 3], key = a === 0 ? -1 : (src[q] << 24 | src[q + 1] << 16 | src[q + 2] << 8 | a) >>> 0
    let i = cache.get(key); if (i === undefined) { i = a === 0 && pal[0][3] === 0 ? 0 : nearest(pal, src[q], src[q + 1], src[q + 2], a); cache.set(key, i) }
    const bx = t.fmt === 4 ? x >> 1 : x, o = t.pix + swz(bx, y, t.stride)
    if (t.fmt === 4) out[o] = x & 1 ? (out[o] & 15) | i << 4 : (out[o] & 0xf0) | i
    else out[o] = i
  }
  return out
}

// ---- language UI archives (ETEXT/NTEXT/RTEXT/TTEXT/VTEXT.cpk): "00 02 00 00" container ----
// +0 u32 0x200, +4 u32 file size; at +0x20: u32 n, u32 nameTable, u32 dataTable, then tables (offsets rel. 0x20).
// Each entry block: 00 03 01 00 | u32 packed | u32 unpacked | 20 bytes 0 | zlib(packed). Blocks are 16-aligned.
export function uiEntries(d) {
  if (d.length < 64 || d.readUInt32LE(0) !== 0x200) return []
  const b = 32, n = d.readUInt32LE(b), nt = b + d.readUInt32LE(b + 4), dt = b + d.readUInt32LE(b + 8)
  const at = Array.from({ length: n }, (_, k) => b + d.readUInt32LE(dt + 4 * k))
  const ends = [...at].sort((x, y) => x - y)
  return at.map((a, k) => {
    const s = b + d.readUInt32LE(nt + 4 * k), next = ends.find((x) => x > a) ?? d.length
    return { k, name: d.toString('latin1', s, d.indexOf(0, s)), at: a, packed: d.readUInt32LE(a + 4), full: d.readUInt32LE(a + 8), room: next - a - 32 }
  })
}
export const uiUnpack = (d, e) => inflateSync(d.subarray(e.at + 32, e.at + 32 + e.packed))
// replace an entry's unpacked data in place; throws if the new stream does not fit the slot
export const bestDeflate = (u) => { let best; for (const level of [9, 8, 7, 6]) for (const memLevel of [9, 8]) for (const strategy of [0, 1]) { const z = deflateSync(u, { level, memLevel, strategy }); if (!best || z.length < best.length) best = z } return best }
export function uiReplace(d, e, unpacked) {
  if (unpacked.length !== e.full) throw new Error('unpacked size changed')
  const z = bestDeflate(unpacked)
  if (z.length > e.room) throw new Error(`${e.name}: ${z.length} > room ${e.room}`)
  const out = Buffer.from(d); out.writeUInt32LE(z.length, e.at + 4); out.fill(0, e.at + 32, e.at + 32 + e.room); z.copy(out, e.at + 32)
  return out
}
// encode an RGBA picture into UI entry e (texture at offset 0 of the entry) and write it in place,
// lowering the palette size until the zlib stream fits the existing slot. -> { data, colors, packed, room }
export function uiReplaceLogo(d, e, rgba, w, h) {
  const u = uiUnpack(d, e)
  for (const colors of [256, 224, 192, 160, 128, 96, 64, 48, 32, 16]) {
    if (colors > texInfo(u).colors) continue
    const u2 = encodeLogo(rgba, w, h, u, 0, colors)
    try { const data = uiReplace(d, e, u2); return { data, colors, packed: data.readUInt32LE(e.at + 4), room: e.room } } catch (x) { if (!/room/.test(x.message)) throw x }
  }
  throw new Error(e.name + ': does not fit even with 16 colours')
}
