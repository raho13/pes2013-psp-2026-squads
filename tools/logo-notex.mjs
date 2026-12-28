// list archive files grouped by unpacked size + head, excluding known texture ids
import { inflateSync } from 'node:zlib'
import { openCpk } from './cpk.mjs'
const [lba, a, b] = process.argv.slice(2).map(Number), c = openCpk('original/pes2013.iso', lba)
let l
const fl = () => l && console.log(`${l.a}-${l.e} n${l.n} raw${l.r0}-${l.r1} full${l.f0}-${l.f1} ${l.h}`)
for (const f of c.files) { if (f.id < a || f.id >= b) continue
  let d; try { d = c.get(f) } catch { d = c.raw(f) }
  let tag = ''
  if (d.length > 40 && d.readUInt32LE(0) === 0x106 << 8 && d[32] === 0x78) try { d = inflateSync(d.subarray(32)); tag = 'z:' } catch {}
  const h = tag + d.subarray(0, 24).toString('hex')
  const k = h.slice(0, 14)
  if (l && l.k === k && f.id - l.e < 3) { l.e = f.id; l.n++; l.r0 = Math.min(l.r0, f.size); l.r1 = Math.max(l.r1, f.size); l.f0 = Math.min(l.f0, d.length); l.f1 = Math.max(l.f1, d.length) }
  else { fl(); l = { k, h, a: f.id, e: f.id, n: 1, r0: f.size, r1: f.size, f0: d.length, f1: d.length } } }
fl()
