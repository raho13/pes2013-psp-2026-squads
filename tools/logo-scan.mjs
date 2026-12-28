// node tools/logo-scan.mjs <lba> <from> <to> <out> : catalogue of 94728529 textures (also nested zlib blocks)
import { writeFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { openCpk } from './cpk.mjs'
const [lba, a, b, out] = process.argv.slice(2), c = openCpk('original/pes2013.iso', +lba), MG = Buffer.from('94728529', 'hex')
const Z = Buffer.from('00060100', 'hex'), res = []
const walk = (d, path, depth) => {
  const L = []
  for (let p = d.indexOf(MG); p >= 0; p = d.indexOf(MG, p + 4)) if (p + 32 <= d.length) L.push([p, d[p + 25], d.readUInt16LE(p + 20), d.readUInt16LE(p + 22)].join(':'))
  if (L.length) res.push([path, d.length, createHash('md5').update(d).digest('hex').slice(0, 8), L.length, L.slice(0, 6).join(' ')].join('\t'))
  if (depth < 3) for (let p = d.indexOf(Z); p >= 0; p = d.indexOf(Z, p + 4)) {
    if (p + 34 > d.length || d[p + 32] !== 0x78) continue
    let u; try { u = inflateSync(d.subarray(p + 32, p + 32 + d.readUInt32LE(p + 4))) } catch { continue }
    walk(u, path + '/' + p, depth + 1)
  }
}
let last, lastPath
for (const f of c.files) { if (f.id < +a || f.id >= +b) continue
  let d; try { d = c.get(f) } catch { continue }
  walk(d, String(f.id), 0) }
writeFileSync(out, res.join('\n') + '\n'); console.log(a, b, res.length)
