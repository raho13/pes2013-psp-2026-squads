import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { api } from './wiki.mjs'
import { rec, squad, N } from './lib.mjs'
import { POS } from './schema.mjs'
const PN = Object.fromEntries(Object.entries(POS).map(([a, b]) => [b, a]))
const T = 'Austria Belgium Bulgaria Croatia Czech_Republic Denmark England Finland France Germany Greece Hungary Republic_of_Ireland Israel Italy Netherlands Northern_Ireland Norway Poland Portugal Romania Russia Scotland Serbia Slovakia Slovenia Spain Sweden Switzerland Turkey Ukraine Wales Algeria Cameroon Ivory_Coast Egypt Ghana Nigeria South_Africa Zambia Costa_Rica Honduras Mexico United_States Argentina Brazil Chile Colombia Ecuador Paraguay Peru Uruguay Australia China Japan North_Korea Saudi_Arabia South_Korea United_Arab_Emirates New_Zealand'.split(' ').map((x) => x.replace(/_/g, ' '))
const men = { Sweden: "Sweden men's national football team", 'United States': "United States men's national soccer team", Australia: "Australia men's national soccer team", 'New Zealand': "New Zealand men's national football team", 'South Africa': "South Africa men's national soccer team" }
const tt = T.map((t) => men[t] || t + ' national football team'), map = {}, got = {}
for (let c = 0; c < 60; c += 30) { let cont = {}; do { const j = await api('en.wikipedia.org', { action: 'query', redirects: '1', prop: 'revisions', rvprop: 'content|timestamp', rvslots: 'main', titles: tt.slice(c, c + 30).join('|'), ...cont }); for (const r of j.query.redirects || []) map[r.from] = r.to; for (const p of j.query.pages) if (p.revisions) got[p.title] = p.revisions[0]; cont = j.continue } while (cont) }
mkdirSync('data/nin', { recursive: true })
T.forEach((t, n) => {
  const r = got[map[tt[n]] || tt[n]]; if (!r) return console.log(n, t, 'SƏHİFƏ YOX')
  const x = r.slots.main.content.replace(/<ref[^>]*\/>|<ref[^>]*>.*?<\/ref>|<!--.*?-->/gs, '')
  const sec = x.split(/\n(?==+[^=])/).filter((s) => (s.match(/\{\{\s*nat fs (?:g |r )?player/gi) || []).length >= 15)
  const intro = sec[0]?.split('\n').slice(1, 8).filter((l) => !/^\{\{nat/i.test(l)).join(' ').slice(0, 400), g = (l, k) => (l.match(new RegExp('\\|\\s*' + k + '\\s*=\\s*((?:\\[\\[[^\\]]*\\]\\]|\\{\\{(?:[^{}]|\\{\\{[^}]*\\}\\})*\\}\\}|[^|}])*)', 'i')) || [])[1]?.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').trim() || '-'
  const rows = (s) => (s || '').split('\n').filter((l) => /nat fs (g |r )?player/i.test(l)).map((l) => [g(l, 'no'), g(l, 'pos'), g(l, 'name'), g(l, 'age').replace(/[{}]/g, ''), g(l, 'caps'), g(l, 'goals'), g(l, 'club')].join(' | '))
  const a = rows(sec[0]), b = rows(sec[1]); console.log(n, t, a.length, b.length)
  writeFileSync(`data/nin/${n}.md`, `# Nation ${n}: ${t} (page edited ${r.timestamp})\nPosition pattern of the first eleven: ${squad(n, N, 23).slice(0, 11).map((i) => PN[rec(i)[53] >> 4]).join(', ')}\n${intro}\n\nno | pos | name | birth | caps | goals | club\n${a.join('\n')}\n\n## Recent call-ups\n${b.join('\n')}\n`)
})
