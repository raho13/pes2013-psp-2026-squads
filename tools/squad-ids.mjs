import { readFileSync } from 'node:fs'
const b = readFileSync('work/46.bin'), pl = new Map(), N = b.length / 124
for (let i = 0; i < N; i++) { const o = i * 124, s = b.subarray(o + 32, o + 48), z = s.indexOf(0); pl.set(b.readUInt32LE(o + 48), { i, name: s.toString('utf8', 0, z < 0 ? 16 : z) }) }
console.log('records', N, 'ids', pl.size, 'max', Math.max(...pl.keys()))
const by = (n) => [...pl].filter(([, p]) => p.name === n).map(([id, p]) => [id, p.i])
for (const n of ['MESSI', 'INIESTA', 'XAVI', 'PUYOL', 'CASILLAS', 'ROONEY']) console.log(n, JSON.stringify(by(n)))
const mates = ['INIESTA', 'XAVI', 'PUYOL'].flatMap(by)
for (const f of [46, 47, 48, 49, 50, 51]) {
  const d = readFileSync(`work/${f}.bin`)
  for (const [k, kind] of [[0, 'id'], [1, 'index']]) for (const m of by('MESSI')) for (let i = 0; i + 2 <= d.length; i += 2) {
    if (d.readUInt16LE(i) !== m[k]) continue
    const near = new Set(); for (let j = Math.max(0, i - 80); j < Math.min(d.length - 1, i + 80); j += 2) if (mates.some((x) => x[k] === d.readUInt16LE(j))) near.add(d.readUInt16LE(j))
    if (near.size > 1) {
      console.log(`#${f} ${kind} messi@${i} mates=${near.size}`)
      const v = []; for (let j = Math.max(0, i - 80); j < i + 80 && j + 2 <= d.length; j += 2) { const x = d.readUInt16LE(j); v.push(k === 0 ? pl.get(x)?.name ?? '~' + x : x) } console.log('   ', v.join(','))
    }
  }
}
