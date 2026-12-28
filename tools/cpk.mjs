import { openSync, readSync } from 'node:fs'
import { inflateSync } from 'node:zlib'

export function openCpk(iso, lba) {
  const fd = openSync(iso, 'r'), base = lba * 2048
  const read = (off, n) => { const b = Buffer.alloc(n); readSync(fd, b, 0, n, base + off); return b }
  const chunk = (off) => { const n = Number(read(off + 8, 8).readBigUInt64LE()); return utf(read(off + 16, n)) }
  const h = chunk(0)[0], files = []
  const num = (v) => Number(v ?? 0)
  if (num(h.TocOffset)) {
    const add = Math.min(num(h.ContentOffset) || Infinity, num(h.TocOffset))
    for (const r of chunk(num(h.TocOffset)))
      files.push({ id: r.ID, name: [r.DirName, r.FileName].filter(Boolean).join('/'), off: num(r.FileOffset) + add, size: r.FileSize, full: r.ExtractSize })
  } else {
    const t = chunk(num(h.ItocOffset))[0]
    const rows = [t.DataL, t.DataH].filter((d) => d?.length).flatMap((d) => utf(d)).sort((a, b) => a.ID - b.ID)
    let off = num(h.ContentOffset)
    for (const r of rows) {
      files.push({ id: r.ID, name: '#' + r.ID, off, size: r.FileSize, full: r.ExtractSize || r.FileSize })
      off += Math.ceil(r.FileSize / h.Align) * h.Align
    }
  }
  return { header: h, files, raw: (f) => read(f.off, f.size), get: (f) => unpack(read(f.off, f.size)) }
}

function utf(b) {
  if (b.toString('latin1', 0, 4) !== '@UTF') { let m = 0x5f; b = Buffer.from(b); for (let i = 0; i < b.length; i++) { b[i] ^= m; m = (m * 0x15) & 255 } }
  if (b.toString('latin1', 0, 4) !== '@UTF') throw new Error('bad @UTF')
  const rowsAt = 8 + b.readUInt16BE(10), str = 8 + b.readUInt32BE(12), dat = 8 + b.readUInt32BE(16)
  const nc = b.readUInt16BE(24), rl = b.readUInt16BE(26), nr = b.readUInt32BE(28)
  const text = (o) => b.toString('utf8', str + o, b.indexOf(0, str + o))
  const val = (t, p) => t < 2 ? [b[p], 1] : t < 4 ? [b.readUInt16BE(p), 2] : t < 6 ? [b.readUInt32BE(p), 4] : t < 8 ? [b.readBigUInt64BE(p), 8]
    : t === 8 ? [b.readFloatBE(p), 4] : t === 10 ? [text(b.readUInt32BE(p)), 4] : [b.subarray(dat + b.readUInt32BE(p), dat + b.readUInt32BE(p) + b.readUInt32BE(p + 4)), 8]
  const cols = []; let p = 32
  for (let i = 0; i < nc; i++) {
    let fl = b[p++]; if (fl === 0) { p += 3; fl = b[p++] }
    const c = { name: text(b.readUInt32BE(p)), t: fl & 15, s: fl & 0xf0 }; p += 4
    if (c.s === 0x30) { const [v, n] = val(c.t, p); c.v = v; p += n }
    cols.push(c)
  }
  return Array.from({ length: nr }, (_, r) => {
    let q = rowsAt + r * rl; const o = {}
    for (const c of cols) if (c.s === 0x50) { const [v, n] = val(c.t, q); o[c.name] = v; q += n } else o[c.name] = c.v
    return o
  })
}

function layla(b) {
  const us = b.readUInt32LE(8), cs = b.readUInt32LE(12), out = Buffer.alloc(us + 256)
  b.copy(out, 0, 16 + cs, 16 + cs + 256)
  let ip = 16 + cs - 1, pool = 0, left = 0, n = 0
  const get = (k) => { let v = 0; while (k) { if (!left) { pool = b[ip--]; left = 8 } const t = Math.min(left, k); v = (v << t) | ((pool >> (left - t)) & ((1 << t) - 1)); left -= t; k -= t } return v }
  const end = us + 255
  while (n < us) {
    if (!get(1)) { out[end - n++] = get(8); continue }
    let ref = end - n + get(13) + 3, len = 3, lvl = 0
    for (; lvl < 4; lvl++) { const w = [2, 3, 5, 8][lvl], v = get(w); len += v; if (v !== (1 << w) - 1) break }
    if (lvl === 4) { let v; do { v = get(8); len += v } while (v === 255) }
    while (len-- && n < us) out[end - n++] = out[ref--]
  }
  return out
}

export function unpack(b) {
  if (b.toString('latin1', 0, 8) === 'CRILAYLA') b = layla(b)
  if (b.toString('latin1', 3, 8) === 'WESYS') { try { return inflateSync(b.subarray(16)) } catch { return b } }
  return b
}
