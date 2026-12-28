import { readFileSync } from 'node:fs'
import { check } from './validate-club.mjs'
import { STATS } from './schema.mjs'
const C = Array.from({ length: 126 }, (_, k) => JSON.parse(readFileSync(`data/clubs/${k}.json`, 'utf8'))), n = (s) => s.normalize('NFD').replace(/[^A-Za-z]/g, '').toLowerCase()
console.log('xətalı', C.map((_, k) => check(k).length ? k : -1).filter((k) => k >= 0))
const m = new Map(); C.forEach((c, k) => c.players.forEach((p) => { for (const q of [n(p.name), p.dob + '|' + n(p.name).slice(-4)]) { const o = m.get(q); if (o && o[0] !== k) console.log('TƏKRAR', p.name, p.dob, C[o[0]].team.name, o[0], '<->', c.team.name, k); else m.set(q, [k]) } }))
const lv = C.map((c, k) => { const x = c.xi.slice(1).map((s) => c.players.find((p) => p.short === s)); return [k, c.team.name, x.reduce((a, p) => a + p.s.slice(0, 25).reduce((q, v) => q + v, 0) / 25, 0) / 10] })
for (const [a, b] of [[0, 20], [20, 40], [40, 60], [60, 78], [78, 98], [98, 126]]) console.log(lv.slice(a, b).sort((p, q) => q[2] - p[2]).map((x) => `${x[1]} ${x[2].toFixed(1)}`).join(', ') + '\n')
const all = C.flatMap((c, k) => c.players.map((p) => ({ ...p, k })))
for (const j of [4, 14, 1, 10, 8, 25]) console.log(STATS[j], all.filter((p) => j !== 1 || p.pos !== 'GK').sort((a, b) => b.s[j] - a.s[j]).slice(0, 12).map((p) => p.short + p.s[j]).join(' '))
console.log('oyunçu', all.length, 'çəki', all.reduce((a, p) => (a[p.wsrc] = (a[p.wsrc] || 0) + 1, a), {}), 'adlar', C.map((c) => c.team.name).join('|'))
