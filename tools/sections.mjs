import { inflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import { openCpk } from './cpk.mjs'
const c = openCpk('original/pes2013.iso', 129328), S = {}
for (const id of [46, 47, 48, 50]) {
  const r = c.get(c.files.find((f) => f.id === id)), n = r.readUInt32LE(32), t = 32 + r.readUInt32LE(36)
  for (let k = 0; k < n; k++) {
    const o = 32 + r.readUInt32LE(t + 4 * k), cs = r.readUInt32LE(o + 4), us = r.readUInt32LE(o + 8)
    let d; try { d = inflateSync(r.subarray(o + 32)) } catch (e) { console.log(`#${id}.${k} @${o} ${e.message} ${r.toString('hex', o, o + 48)}`); continue }
    S[`${id}.${k}`] = d; writeFileSync(`work/${id}_${k}.bin`, d)
    console.log(`#${id}.${k} @${o} packed=${cs} full=${us}/${d.length}`)
  }
}
const b = S['46.0'], N = b.length / 124, nm = []
for (let i = 0; i < N; i++) { const s = b.subarray(i * 124 + 32, i * 124 + 48), z = s.indexOf(0); nm.push(s.toString('utf8', 0, z < 0 ? 16 : z)) }
for (const [k, d] of Object.entries(S)) {
  if (k.endsWith('.0') && (k[1] === '6' || k[1] === '7')) continue
  console.log(`\n== ${k} len=${d.length}`)
  for (let i = 0; i < Math.min(d.length, 128); i += 32) console.log(String(i).padStart(6), d.toString('hex', i, i + 32).replace(/(....)/g, '$1 '), d.toString('latin1', i, i + 32).replace(/[^\x20-\x7e]/g, '.'))
  const best = []; for (let s = 2; s <= 700 && s < d.length / 3; s += 2) { let q = 0, t = 0; for (let i = 0; i + s < d.length; i++) if (d[i]) { t++; if (d[i] === d[i + s]) q++ } best.push([s, +(q / t).toFixed(2)]) }
  console.log('  strides', JSON.stringify(best.sort((x, y) => y[1] - x[1]).slice(0, 5)))
  const pos = []; for (let i = 0; i + 2 <= d.length; i += 2) if (d.readUInt16LE(i) === 1021) pos.push(i)
  console.log('  Messi index at', pos.slice(0, 8).join(' ') || 'none')
  for (const p of pos.slice(0, 3)) { const v = []; for (let j = Math.max(0, p - 48); j < p + 48 && j + 2 <= d.length; j += 2) { const x = d.readUInt16LE(j); v.push(x && nm[x] ? nm[x] : '~' + x) } console.log('   ', p, v.join(', ')) }
}
