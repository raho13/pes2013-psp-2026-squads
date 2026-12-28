// names inside UI archives (wrapper byte1 = 0e/04/01/06)
import { inflateSync } from 'node:zlib'
import { openCpk } from './cpk.mjs'
const c = openCpk('original/pes2013.iso', 129328), [a, b] = process.argv.slice(2).map(Number)
for (const f of c.files) { if (f.id < a || f.id >= b) continue
  let d = c.raw(f); if (d.length < 40) continue
  if (d[2] === 1 && d[3] === 0 && d[32] === 0x78) try { d = inflateSync(d.subarray(32)) } catch { continue }
  const s = d.toString('latin1').match(/[a-zA-Z0-9][\w.\-]{4,40}(?=\0)/g)?.filter((x) => /[a-z]{3}/i.test(x)) ?? []
  if (s.length) console.log(f.id, d[1].toString(16), f.size, d.length, s.length, s.slice(0, 40).join(' ')) }
