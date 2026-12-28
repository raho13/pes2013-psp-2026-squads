import { readFileSync, readdirSync } from 'node:fs'
import { NAT } from './schema.mjs'
const n = +process.argv[2], code = Object.keys(NAT)[n]; console.log('nation', n, 'code', code)
const fs = readdirSync('data/clubs').filter((f) => /^\d+\.json$/.test(f)).sort((a, b) => parseInt(a) - parseInt(b))
const l = fs.flatMap((f) => { const j = JSON.parse(readFileSync('data/clubs/' + f, 'utf8')); return j.players.filter((p) => p.nat === code).map((p) => [p.s.slice(0, 25).reduce((a, x) => a + x, 0) / 25, `${parseInt(f)}:${p.short} | ${p.name} | ${p.pos} | ${p.dob} | ${j.team.name}`]) }).sort((a, b) => b[0] - a[0])
console.log(l.map((x) => x[1] + ' | ' + x[0].toFixed(0)).join('\n'))
