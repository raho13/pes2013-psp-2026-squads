// per file: wrapper, unpack status, content summary (textures by magic, GIM/TIM2/PNG, head)
import { inflateSync } from 'node:zlib'
import { openCpk } from './cpk.mjs'
const [lba, a, b] = process.argv.slice(2).map(Number), c = openCpk('original/pes2013.iso', lba)
for (const f of c.files) { if (f.id < a || f.id >= b) continue
  let d; try { d = c.get(f) } catch { continue }
  if (d.length < 40) { console.log(f.id, d.length, 'tiny'); continue }
  const w = d.subarray(0, 4).toString('hex'); let u = d, st = 'raw'
  if (d[2] === 1 && d[3] === 0) { st = 'packed?'; for (const o of [16, 32]) if (d[o] === 0x78) try { u = inflateSync(d.subarray(o)); st = 'z' + o; break } catch {} }
  const cnt = (s) => { let n = 0; for (let p = u.indexOf(s); p >= 0; p = u.indexOf(s, p + 1)) n++; return n }
  console.log(f.id, d.length, w, st, u.length, 'tex' + cnt(Buffer.from('94728529', 'hex')), 'gim' + cnt('MIG.00'), 'tm2:' + cnt('TIM2'), 'png' + cnt('\x89PNG'), 'wesys' + cnt('WESYS'), u.subarray(0, 24).toString('hex'), JSON.stringify(u.toString('latin1', 0, 32).replace(/[^ -~]/g, '.')))
}
