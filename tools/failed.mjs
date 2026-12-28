import { inflateSync, inflateRawSync } from 'node:zlib'
import { openSync, readSync } from 'node:fs'
import { openCpk } from './cpk.mjs'
const iso = 'original/pes2013.iso', fd = openSync(iso, 'r')
const rd = (l, n) => { const b = Buffer.alloc(n); readSync(fd, b, 0, n, l * 2048); return b }
const s = rd(56544, 560), k = s.readUInt32LE(8), d = s.readUInt32LE(12)
for (let i = 0; i < s.readUInt32LE(16); i++) { const o = 20 + 16 * i, ks = k + s.readUInt16LE(o); if (s.readUInt16LE(o + 2) === 0x204) { const v = d + s.readUInt32LE(o + 12); console.log(s.toString('latin1', ks, s.indexOf(0, ks)), '=', s.toString('utf8', v, s.indexOf(0, v))) } }
console.log('EBOOT module', rd(544, 64).toString('latin1', 10, 38).replace(/\0.*/s, ''))
const c = openCpk(iso, 129328), groups = {}, big = []
const names = ['MESSI', 'INIESTA', 'CASILLAS', 'ROONEY', 'Messi', 'Iniesta'].flatMap((w) => [Buffer.from(w), Buffer.from(w, 'utf16le')])
for (const f of c.files) {
  const b = c.get(f); if (b.length < 16) continue
  if (b[0] === 0 && b[2] === 1) { let ok = false; for (const o of [32, 16]) try { inflateSync(b.subarray(o)); ok = true; break } catch {} if (ok) continue }
  const h = b.toString('hex', 0, 4), g = (groups[h] ??= { n: 0, ids: [], bytes: 0 }); g.n++; g.bytes += b.length; if (g.ids.length < 6) g.ids.push(f.id)
  let via = ''
  for (let o = 0; o < Math.min(b.length - 2, 512) && !via; o++) {
    if (b[o] === 0x78 && [0x01, 0x5e, 0x9c, 0xda].includes(b[o + 1])) try { const x = inflateSync(b.subarray(o)); via = `zlib@${o} full=${x.length}` + (names.some((p) => x.includes(p)) ? ' NAMES!' : '') } catch {}
  }
  if (!via) for (const o of [16, 32]) try { const x = inflateRawSync(b.subarray(o)); if (x.length > 64) { via = `raw@${o} full=${x.length}` + (names.some((p) => x.includes(p)) ? ' NAMES!' : ''); break } } catch {}
  if (via) g.via = (g.via ?? 0) + 1
  if (via.includes('NAMES') || (b.length > 40000 && f.id > 31)) big.push(`#${f.id} ${b.length} ${b.toString('hex', 0, 32)} ${via}`)
}
console.log('groups'); for (const [h, g] of Object.entries(groups).sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 25)) console.log(h, JSON.stringify(g))
console.log('big', big.length); console.log(big.filter((l) => l.includes('NAMES')).join('\n')); console.log(big.slice(0, 60).join('\n'))
