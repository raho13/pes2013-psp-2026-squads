// node tools/logo-dump.mjs id [bytes] [offset] : hex+ascii of the unpacked file
import { inflateSync } from 'node:zlib'
import { openCpk } from './cpk.mjs'
const c = openCpk('original/pes2013.iso', 129328), M = new Map(c.files.map((f) => [f.id, f]))
export function unp(id) { const d = c.raw(M.get(id)); return d[2] === 1 && d[3] === 0 && d[32] === 0x78 ? inflateSync(d.subarray(32)) : d }
if (process.argv[1]?.endsWith('logo-dump.mjs')) {
  const [id, n = 256, o = 0] = process.argv.slice(2).map(Number), d = unp(id); console.log('#' + id, d.length)
  for (let p = o; p < Math.min(o + n, d.length); p += 32) console.log(p.toString(16).padStart(6), d.subarray(p, p + 32).toString('hex').replace(/(.{8})/g, '$1 '), d.toString('latin1', p, p + 32).replace(/[^ -~]/g, '.'))
}
