import { inflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import { openCpk } from './cpk.mjs'
const c = openCpk('original/pes2013.iso', 129328), D = {}
const hex = (b, o, n) => b.toString('hex', o, o + n).replace(/(.{8})/g, '$1 ')
const asc = (b, o, n) => b.toString('latin1', o, o + n).replace(/[^\x20-\x7e]/g, '.')
for (const id of [46, 47, 48, 49, 50, 51]) {
  const r = c.get(c.files.find((f) => f.id === id)), z = id < 48 ? 112 : 96
  const e = inflateSync(r.subarray(z), { info: true }), b = e.buffer; D[id] = b
  writeFileSync(`work/${id}.bin`, b)
  console.log(`#${id} raw=${r.length} used=${e.engine.bytesWritten} full=${b.length}\n  hdr ${hex(r, 0, z)}`)
}
for (const [x, y] of [[46, 47], [48, 49], [50, 51]]) { let n = 0, f = -1; for (let i = 0; i < D[x].length; i++) if (D[x][i] !== D[y][i]) { n++; if (f < 0) f = i } console.log(`diff ${x}/${y}: ${n} first ${f}`) }
const b = D[46]
const find = (w) => { const o = []; for (const enc of ['latin1', 'utf16le']) { const p = Buffer.from(w, enc); for (let i = b.indexOf(p); i >= 0 && o.length < 6; i = b.indexOf(p, i + 1)) o.push(i + (enc === 'latin1' ? '' : 'w')) } return o }
for (const w of ['MESSI', 'Messi', 'INIESTA', 'Iniesta', 'CASILLAS', 'ROONEY', 'BARCELONA', 'Barcelona']) console.log(w, find(w).join(' '))
for (let st = 0, best = []; st < 1; st++) { for (let s = 16; s <= 400; s += 2) { let q = 0, t = 0; for (let i = 0; i + s < 400000; i += 7) { t++; if (b[i] === b[i + s]) q++ } best.push([s, +(q / t).toFixed(3)]) } console.log('strides', JSON.stringify(best.sort((p, q) => q[1] - p[1]).slice(0, 10))) }
const show = (o, n) => { for (let i = o; i < o + n; i += 32) console.log(String(i).padStart(7), hex(b, i, 32), asc(b, i, 32)) }
console.log('start'); show(0, 256)
const m = parseInt(find('MESSI')[0] ?? find('Messi')[0]); console.log('messi'); show(Math.max(0, m - 192), 416)
console.log('end'); show(b.length - 128, 128)
