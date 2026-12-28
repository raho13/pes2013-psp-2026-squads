// UI texture archives in the language CPKs: 00 02 00 00 container -> named zlib textures
import { inflateSync } from 'node:zlib'
import { openCpk } from './cpk.mjs'
export const LBA = { E: 282720, N: 290112, R: 297520, T: 304928, V: 312304 }
export const open = (k = 'E') => { const c = openCpk('original/pes2013.iso', LBA[k]); const M = new Map(c.files.map((f) => [f.id, f])); return { c, M, raw: (id) => c.raw(M.get(id)) } }
// -> [{ name, at (file offset of the 32-byte block header), packed, full }]
export function entries(d) {
  if (d.length < 64 || d.readUInt32LE(0) !== 0x200) return []
  const b = 32, n = d.readUInt32LE(b), nt = b + d.readUInt32LE(b + 4), dt = b + d.readUInt32LE(b + 8)
  return Array.from({ length: n }, (_, k) => {
    const s = b + d.readUInt32LE(nt + 4 * k), at = b + d.readUInt32LE(dt + 4 * k)
    return { k, name: d.toString('latin1', s, d.indexOf(0, s)), at, packed: d.readUInt32LE(at + 4), full: d.readUInt32LE(at + 8) }
  })
}
export const unpackEntry = (d, e) => inflateSync(d.subarray(e.at + 32, e.at + 32 + e.packed))
