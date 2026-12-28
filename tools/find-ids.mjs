import { inflateSync } from 'node:zlib'
import { openCpk } from './cpk.mjs'
const [arc, lba] = process.argv.slice(2)
const iso = 'original/pes2013.iso'
const main = openCpk(iso, 129328)
const inflate = (b) => { if (b.length > 40 && b[0] === 0 && b[2] === 1) for (const o of [32, 16]) try { return inflateSync(b.subarray(o)) } catch {} return b }
const t = main.get(main.files.find((f) => f.id === 520))
const recs = []
for (let o = 0x28; o + 56 <= t.length; o += 56) {
  const name = t.toString('utf8', o + 8, o + 56).replace(/\0.*$/s, '')
  if (!name || t.readUInt32LE(o + 4) !== t.readUInt32LE(o) + 1) { if (recs.length > 100) { if (arc === '0TEXT') console.log('table stops at', o.toString(16), 'after', recs.length); break } continue }
  recs.push([t.readUInt32LE(o), name])
}
const ids = new Set(recs.map((r) => r[0]))
if (arc === '0TEXT') {
  console.log('names', recs.length, 'id range', Math.min(...ids), Math.max(...ids))
  console.log(recs.filter((r) => /^(MESSI|INIESTA|XAVI|CASILLAS|ROONEY|PIRLO|C\. RONALDO|RONALDO)$/.test(r[1])))
}
const c = openCpk(iso, +lba), found = []
for (const f of c.files) {
  if (arc === '0TEXT' && f.id >= 520 && f.id <= 531) continue
  const raw = c.get(f), b = inflate(raw)
  if (b.length < 400) continue
  const r = { full: 0, plus: 0, first: -1, gaps: {}, set: new Set() }; let prev = -1
  for (let i = 0; i + 4 <= b.length; i += 2) {
    const v = b.readUInt32LE(i)
    if (v > 0xffff && (ids.has(v) || ids.has(v - 1))) { r.full++; r.set.add(v); if (r.first < 0) r.first = i; if (prev >= 0) r.gaps[i - prev] = (r.gaps[i - prev] ?? 0) + 1; prev = i }
  }
  if (r.set.size > 40) found.push([r.set.size, `${arc}#${f.id} raw=${raw.length} full=${b.length} hits=${r.full} unique=${r.set.size} first=${r.first} gaps=${JSON.stringify(Object.entries(r.gaps).sort((a, b) => b[1] - a[1]).slice(0, 4))} head=${b.toString('hex', 0, 48)}`])
}
console.log(`== ${arc} candidates ${found.length}`); console.log(found.sort((a, b) => b[0] - a[0]).slice(0, 20).map((r) => r[1]).join('\n'))
if (arc === '0TEXT') for (const id of [506, 507, 508, 511, 512, 513, 514, 515, 516, 517, 518, 519]) { const b = inflate(main.get(main.files.find((f) => f.id === id))); console.log(id, b.length, b.toString('hex', 0, 64)) }
