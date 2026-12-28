import { readFileSync } from 'node:fs'
const b = readFileSync('work/46_0.bin'), cl = readFileSync('work/46_2.bin'), nt = readFileSync('work/46_1.bin'), N = b.length / 124
const real = new Set(); for (const d of [cl, nt]) for (let i = 0; i < d.length; i += 2) { const v = d.readUInt16LE(i); if (v && v < N) real.add(v) }
const pl = [...real].sort((x, y) => x - y).map((i) => { const r = b.subarray(i * 124, i * 124 + 124), s = r.subarray(32, 48), z = s.indexOf(0); return { i, r, name: s.toString('utf8', 0, z < 0 ? 16 : z), id: r.readUInt32LE(48) } })
console.log('players in squads', pl.length, 'with own id', pl.filter((p) => (p.id & 0xffff) !== 65535).length)
console.log('\nCOLUMNS low7: mean | top | bottom')
for (let o = 52; o < 86; o++) {
  const v = pl.map((p) => [p.r[o] & 127, p.name]).sort((x, y) => y[0] - x[0])
  console.log(o, 'avg', (v.reduce((a, x) => a + x[0], 0) / v.length).toFixed(0), 'flag%', (100 * pl.filter((p) => p.r[o] & 128).length / pl.length).toFixed(0), '|', v.slice(0, 7).map((x) => x.join(' ')).join(', '), '|', v.slice(-3).map((x) => x.join(' ')).join(', '))
}
console.log('\nTAIL bytes 84..123'); console.log(' '.repeat(16), Array.from({ length: 40 }, (_, i) => String(84 + i).slice(-2)).join(' '))
const want = [599, 601, 608, 610, 617, 1020, 1021, 1022, 3458, 160, 194, 195, 600]
for (const p of want.map((i) => pl.find((x) => x.i === i)).filter(Boolean)) console.log(p.name.padEnd(16), p.r.toString('hex', 84).replace(/(..)/g, '$1 '))
console.log('\nTAIL distinct values (own-id players | generic)')
const own = pl.filter((p) => (p.id & 0xffff) !== 65535), gen = pl.filter((p) => (p.id & 0xffff) === 65535)
for (let o = 84; o < 124; o++) { const f = (g) => { const m = {}; for (const p of g) m[p.r[o]] = (m[p.r[o]] ?? 0) + 1; const e = Object.entries(m).sort((x, y) => y[1] - x[1]); return `${e.length} [${e.slice(0, 4).map((x) => x.join('x')).join(' ')}]` }; console.log(o, f(own), '|', f(gen)) }
console.log('\nHEIGHT/WEIGHT/AGE search: known heights Messi169 Pique192 Casillas185 Iniesta170 Ramos183 Puyol178')
const H = { 1021: 169, 600: 192, 599: 185, 608: 170, 601: 183, 3458: 178 }, ks = Object.keys(H).map((i) => [b.subarray(i * 124, i * 124 + 124), H[i]])
for (let bit = 52 * 8; bit < 123 * 8; bit++) for (const w of [6, 7, 8]) { const g = (r) => { const y = bit >> 3; return ((r[y] | (r[y + 1] << 8)) >> (bit & 7)) & ((1 << w) - 1) }; const d = ks.map(([r, h]) => h - g(r)); if (Math.max(...d) - Math.min(...d) <= 3) console.log(`bit ${bit} (byte ${bit >> 3}.${bit & 7}) w${w} offsets ${d}`) }
