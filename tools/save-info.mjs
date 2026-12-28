import { readFileSync } from 'node:fs'
for (const base of process.argv.slice(2)) {
  const b = readFileSync(base + '/DATA.BIN'), c = new Array(256).fill(0)
  for (const x of b) c[x]++
  const e = -c.filter(Boolean).reduce((a, v) => a + (v / b.length) * Math.log2(v / b.length), 0)
  console.log('==', base.slice(-12), b.length, 'entropy', e.toFixed(3), 'head', b.toString('hex', 0, 32))
  const t = b.toString('latin1')
  console.log(' ascii', (t.match(/[A-Za-z .]{6,}/g) ?? []).slice(0, 20))
  console.log(' utf16', (t.match(/(?:[A-Za-z .]\0){5,}/g) ?? []).slice(0, 20).map((s) => s.replaceAll('\0', '')))
  const s = readFileSync(base + '/PARAM.SFO'), k = s.readUInt32LE(8), d = s.readUInt32LE(12)
  for (let i = 0; i < s.readUInt32LE(16); i++) {
    const o = 20 + 16 * i, ks = k + s.readUInt16LE(o), f = s.readUInt16LE(o + 2), n = s.readUInt32LE(o + 4), v = d + s.readUInt32LE(o + 12)
    const key = s.toString('latin1', ks, s.indexOf(0, ks))
    console.log('  ', key, f === 0x404 ? s.readUInt32LE(v) : f === 0x204 ? s.toString('utf8', v, v + n).replace(/\0+$/, '') : s.toString('hex', v, v + Math.min(n, 48)))
  }
}
