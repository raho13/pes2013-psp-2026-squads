import { inflateSync } from 'node:zlib'
import { openCpk } from './cpk.mjs'
const [arc, lba] = process.argv.slice(2)
const c = openCpk('original/pes2013.iso', +lba)
const words = ['MESSI', 'INIESTA', 'CASILLAS', 'ROONEY', 'Messi', 'Iniesta', 'Casillas', 'Rooney', 'BARCELONA', 'Barcelona', 'REAL MADRID', 'Real Madrid', 'JUVENTUS', 'Juventus']
const pats = words.flatMap((w) => [[w, Buffer.from(w)], [w + '/16', Buffer.from(w, 'utf16le')]])
let inflated = 0, failed = 0; const hits = []
for (const f of c.files) {
  let b = c.get(f)
  if (b.length > 40 && b[0] === 0 && b[2] === 1) { let ok = false; for (const o of [32, 16]) try { b = inflateSync(b.subarray(o)); ok = true; break } catch {} ok ? inflated++ : failed++ }
  const h = pats.map(([w, p]) => [w, b.indexOf(p)]).filter(([, i]) => i >= 0)
  if (h.length) {
    const i = h[0][1], s = Math.max(0, i - 48)
    hits.push(`#${f.id} raw=${f.size} full=${b.length} ${h.map((x) => x.join('@')).join(' ')}\n    ${b.toString('hex', s, i + 48)}\n    ${b.toString('latin1', s, i + 48).replace(/[^\x20-\x7e]/g, '.')}`)
  }
}
console.log(`== ${arc} files=${c.files.length} inflated=${inflated} failed=${failed} hits=${hits.length}`); console.log(hits.slice(0, 40).join('\n'))
