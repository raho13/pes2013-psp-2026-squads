import { openCpk } from './cpk.mjs'
const c = openCpk('original/pes2013.iso', 129328), out = []
for (const f of c.files) {
  const b = c.get(f); if (b.length < 60000) continue
  const n = Math.min(b.length, 60000); let best = [0, 0]
  for (let st = 16; st <= 260; st += 4) {
    let eq = 0, t = 0
    for (let i = 4096; i + st < n; i += 3) { t++; if (b[i] === b[i + st] && b[i]) eq++ }
    if (eq / t > best[1]) best = [st, eq / t]
  }
  out.push([f.id, f.size, b.length, b.toString('hex', 0, 16), best[0], +best[1].toFixed(3)])
}
console.log('large files', out.length)
console.log(out.filter((r) => r[0] < 1200).slice(0, 70).map((r) => r.join(' ')).join('\n'))
