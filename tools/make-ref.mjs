import { writeFileSync } from 'node:fs'
import { rec, lat, squad } from './lib.mjs'
import { STATS, POS } from './schema.mjs'
const PN = Object.fromEntries(Object.entries(POS).map(([a, b]) => [b, a])), s = (i) => Array.from({ length: 26 }, (_, j) => rec(i)[54 + j] & 127)
let o = '# PES 2013 stat scale (taken from the real game database)\n\nStat order: ' + STATS.map((n, i) => i + ' ' + n).join(', ') + '\n\n## Anchors (club: name pos height/weight [26 stats])\n'
for (const k of [80, 92, 7, 2, 48, 104, 25, 3, 19, 54, 72, 91, 76, 38, 103]) { const q = squad(k).filter(Boolean); const seen = {}; for (const i of q) { const p = PN[rec(i)[53] >> 4]; if ((seen[p] = (seen[p] || 0) + 1) > ([80, 92, 104].includes(k) ? 2 : 1)) continue; o += `club${k} ${lat(i)} ${p} ${(rec(i)[88] & 63) + 148}/${rec(i)[89] & 127} [${s(i).join(',')}]\n` } }
o += '\n## Mean of the starting eleven outfield players, by club level\n'
for (const [n, ks] of Object.entries({ 'elite (Barcelona, Real, Bayern, City)': [80, 92, 104, 6], 'strong (Lille, Everton, Valencia, Porto)': [25, 3, 95, 113], 'mid top-5 league': [15, 41, 85, 37, 59], 'low top-5 league': [38, 54, 91, 11], 'Eredivisie mid': [65, 73, 64], 'Eredivisie low': [76, 77, 70] })) { const q = ks.flatMap((k) => squad(k).slice(1, 11)).filter(Boolean).map(s); o += `${n}: [${STATS.map((_, j) => Math.round(q.reduce((a, x) => a + x[j], 0) / q.length)).join(',')}]\n` }
writeFileSync('data/ref.md', o); console.log(o.length); console.log(o.slice(-1500))
