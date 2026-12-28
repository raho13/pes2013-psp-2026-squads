import { inflateSync } from 'node:zlib'
import { openCpk } from './cpk.mjs'
const [arc, lba] = process.argv.slice(2), iso = 'original/pes2013.iso'
const main = openCpk(iso, 129328)
const inflate = (b) => { if (b.length > 40 && b[0] === 0 && b[2] === 1) for (const o of [32, 16]) try { return inflateSync(b.subarray(o)) } catch {} return b }
const t = main.get(main.files.find((f) => f.id === 520)), recs = []
for (let o = 0x28; o + 56 <= t.length; o += 56) {
  const raw = t.subarray(o + 8, o + 56), z = raw.indexOf(0), name = raw.toString('utf8', 0, z < 0 ? 48 : z)
  recs.push({ n: recs.length, a: t.readUInt32LE(o), b: t.readUInt32LE(o + 4), name })
}
const pick = (re) => recs.filter((r) => re.test(r.name))
const stars = pick(/MESSI$|INIESTA|^XAVI|PUYOL|PIQU|BUSQUETS|CASILLAS|SERGIO RAMOS|BENZEMA|ROONEY|PIRLO|BUFFON|CRISTIANO|RONALDO/)
if (arc === '0TEXT') {
  console.log('records', recs.length, 'named', recs.filter((r) => /^[\x20-\x7e\u00c0-\u024f]{2,}$/.test(r.name)).length)
  console.log(stars.map((r) => `${r.n}:${r.a}/${r.b} ${r.name}`).join('\n'))
  console.log('odd', recs.filter((r) => r.b !== r.a + 1).slice(0, 8).map((r) => `${r.n}:${r.a}/${r.b} ${r.name}`).join(' | '))
}
const one = (re) => pick(re)[0]
const trio = [one(/^MESSI$/), one(/INIESTA/), one(/^XAVI/)].filter(Boolean)
const c = openCpk(iso, +lba), hits = []
const all = (b, p) => { const o = []; for (let i = b.indexOf(p); i >= 0 && o.length < 4000; i = b.indexOf(p, i + 1)) o.push(i); return o }
const enc = { u32: [(v) => { const b = Buffer.alloc(4); b.writeUInt32LE(v); return b }], u16: [(v) => { const b = Buffer.alloc(2); b.writeUInt16LE(v & 0xffff); return b }] }
for (const f of c.files) {
  if (arc === '0TEXT' && f.id >= 520 && f.id <= 531) continue
  const b = inflate(c.get(f)); if (b.length < 200) continue
  for (const key of ['a', 'b', 'n']) for (const w of ['u32', 'u16']) {
    const [x, y, z] = trio.map((r) => all(b, enc[w][0](r[key])))
    if (!x?.length || !y?.length || !z?.length) continue
    for (const i of x) {
      const j = y.find((q) => Math.abs(q - i) < 160 && q !== i), k = z.find((q) => Math.abs(q - i) < 160 && q !== i)
      if (j !== undefined && k !== undefined && (j - i) % 2 === 0 && (k - i) % 2 === 0) { hits.push(`${arc}#${f.id} ${key}/${w} full=${b.length} messi@${i} iniesta@${j} xavi@${k} :: ${b.toString('hex', Math.max(0, i - 32), i + 32)}`); break }
    }
  }
}
console.log(`== ${arc} hits ${hits.length}`); console.log(hits.slice(0, 25).join('\n'))
