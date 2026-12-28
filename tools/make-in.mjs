import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { rec, lat, squad } from './lib.mjs'
import { STATS, POS } from './schema.mjs'
const PN = Object.fromEntries(Object.entries(POS).map(([a, b]) => [b, a]))
for (const s of JSON.parse(readFileSync(process.argv[2] || 'data/squads.json', 'utf8'))) {
  if (existsSync(`data/in/${s.k}.md`) || s.squad.some((p) => !p.got)) continue
  const starters = squad(s.k).slice(0, 11).map((i) => PN[rec(i)[53] >> 4])
  const old = s.isNew ? '' : '\n## 2012 squad of this club in the original game (only useful if someone is still here)\n' + squad(s.k).filter(Boolean).map((i) => `${lat(i)} ${PN[rec(i)[53] >> 4]} ${(rec(i)[88] & 63) + 148}/${rec(i)[89] & 127}`).join('; ')
  writeFileSync(`data/in/${s.k}.tmp`, `# Slot ${s.k}: ${s.page} (Wikipedia squad section "${s.sec}", page edited ${s.ts})\n\nStarting eleven position pattern of this slot in the game: ${starters.join(', ')}\n\nno | name | nat | pos | role | dob | height | weight | caps | note\n` + s.squad.map((p) => [p.no || '-', p.name, p.nat, p.pos, p.role || '-', p.dob || '-', p.h || '-', p.w || '-', p.caps ?? '-', p.note || ''].join(' | ')).join('\n') + '\n' + old + '\n')
  renameSync(`data/in/${s.k}.tmp`, `data/in/${s.k}.md`)
}
console.log('hazır giriş', Array.from({ length: 126 }, (_, k) => k).filter((k) => existsSync(`data/in/${k}.md`)).length)
