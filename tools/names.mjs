import { createHash } from 'node:crypto'
import { openCpk } from './cpk.mjs'
const c = openCpk('original/pes2013.iso', 129328)
const at = (id) => c.files.find((f) => f.id === id)
const dump = (b, o, n) => { for (let i = Math.max(0, o); i < Math.min(b.length, o + n); i += 16) { const r = b.subarray(i, i + 16); console.log(i.toString(16).padStart(6), r.toString('hex').replace(/(..)/g, '$1 ').padEnd(48), r.toString('latin1').replace(/[^\x20-\x7e]/g, '.')) } }
console.log('neighbours')
for (let i = 505; i <= 545; i++) { const f = at(i); if (f) { const b = c.get(f); console.log(i, f.size, b.length, createHash('md5').update(b).digest('hex').slice(0, 8), b.toString('hex', 0, 24)) } }
const b = c.get(at(520))
console.log('#520 start'); dump(b, 0, 160)
const m = b.indexOf('MESSI'); console.log('#520 around MESSI', m); dump(b, (m & ~15) - 64, 160)
const refs = (v) => { const o = []; for (let i = 0; i + 4 <= b.length; i++) if (b.readUInt32LE(i) === v) o.push(i); return o }
let s = m; while (s && b[s - 1]) s--
console.log('string start', s, 'pointers', [0, 4, 8, 12, 16, 32].map((d) => [d, refs(s - d)]).filter(([, r]) => r.length))
console.log('#520 end'); dump(b, b.length - 96, 96)
