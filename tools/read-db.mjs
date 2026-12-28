import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { openCpk } from './cpk.mjs'
const b = readFileSync('work/46.bin'), N = b.length / 124, pl = []
for (let i = 0; i < N; i++) { const o = i * 124, s = b.subarray(o + 32, o + 48), z = s.indexOf(0); pl.push({ i, id: b.readUInt32LE(o + 48), name: s.toString('utf8', 0, z < 0 ? 16 : z) }) }
const freq = {}; for (const p of pl) freq[p.id] = (freq[p.id] ?? 0) + 1
console.log('empty', pl.filter((p) => !p.name).length, 'id>65535', pl.filter((p) => p.id > 65535).length, 'dups', Object.entries(freq).filter(([, n]) => n > 1).sort((x, y) => y[1] - x[1]).slice(0, 6).join(' '))
console.log('ranges'); for (let i = 1; i < N; i += 190) console.log(i, pl.slice(i, i + 6).map((p) => `${p.name}:${p.id}`).join(' | '))
const pick = (re) => pl.filter((p) => re.test(p.name))
const barca = pick(/MESSI|INIESTA|XAVI|PUYOL|PIQU|BUSQUETS|FABREGAS|F.BREGAS|VALD.S|PEDRO$/), real = pick(/CASILLAS|SERGIO RAMOS|BENZEMA|ZIL|XABI|KHEDIRA|MARCELO$|DI MARIA|PEPE$/)
for (const g of [barca, real]) console.log(g.map((p) => `${p.name}:${p.i}/${p.id}`).join(' | '))
const c = openCpk('original/pes2013.iso', 129328), bufs = []
for (const f of c.files) {
  if (f.id > 1200 && f.id < 9500) continue
  const r = c.get(f); bufs.push([`${f.id}raw`, r])
  if (r[0] === 0 && r[1] === 6) for (const o of [32, 48, 64, 80, 96, 112]) try { bufs.push([`${f.id}z${o}`, inflateSync(r.subarray(o))]); break } catch {}
}
const res = []
for (const [n, d] of bufs) for (const [gn, g] of [['barca', barca], ['real', real]]) for (const k of ['i', 'id']) {
  const set = new Set(g.map((p) => p[k]).filter((v) => v > 50 && v < 65536)); let best = [0, 0]
  for (const a of [0, 1]) { const pos = []; for (let i = a; i + 2 <= d.length; i += 2) if (set.has(d.readUInt16LE(i))) pos.push([i, d.readUInt16LE(i)])
    for (let x = 0; x < pos.length; x++) { const u = new Set(); for (let y = x; y < pos.length && pos[y][0] - pos[x][0] < 130; y++) u.add(pos[y][1]); if (u.size > best[0]) best = [u.size, pos[x][0]] } }
  if (best[0] >= 4) res.push([best[0], `${n} ${gn} ${k} uniq=${best[0]}/${set.size} @${best[1]} len=${d.length} :: ${Array.from({ length: 34 }, (_, q) => best[1] + q * 2 + 2 <= d.length ? d.readUInt16LE(best[1] + q * 2) : 0).map((v) => (k === 'i' ? pl[v]?.name : pl.find((p) => p.id === v)?.name) || '~' + v).join(',')}`])
}
console.log('squad candidates', res.length); console.log(res.sort((x, y) => y[0] - x[0]).slice(0, 14).map((r) => r[1]).join('\n'))
