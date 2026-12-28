import { readFileSync, writeFileSync } from 'node:fs'
import { api } from './wiki.mjs'
const slots = readFileSync('data/slots.txt', 'utf8').trim().split(/\r?\n/).map((l) => { const [k, t, n] = l.split('|'); return { k: +k, t, isNew: n === 'new' } })
const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n))
async function pages(titles, params, host = 'en.wikipedia.org') {
  const out = new Map()
  for (const c of chunk([...new Set(titles)], 50)) {
    let cont = {}, acc = new Map(), map = {}
    do {
      const j = await api(host, { action: 'query', redirects: '1', titles: c.join('|'), ...params, ...cont })
      for (const r of [...(j.query.normalized || []), ...(j.query.redirects || [])]) map[r.from] = r.to
      for (const p of j.query.pages) acc.set(p.title, { ...acc.get(p.title), ...p })
      cont = j.continue
    } while (cont)
    for (const t of c) { let x = t; for (let i = 0; i < 4 && map[x]; i++) x = map[x]; out.set(t, acc.get(x)) }
  }
  return out
}
const clubs = await pages(slots.map((s) => s.t), { prop: 'revisions', rvprop: 'content|timestamp', rvslots: 'main' })
// bəzi klubların heyəti ayrı şablondadır / bölmədədir: ilk böyük "fs start" qrupu götürülür
const strip = (s) => s.replace(/<ref[^>]*\/>|<ref[^>]*>.*?<\/ref>|<!--.*?-->/gs, '')
const players = (sec) => [...sec.matchAll(/\{\{\s*(?:fs player|football squad player|fs2 player)\s*\|(.*)/gi)].map((m) => {
  const g = (k) => (m[1].match(new RegExp('(?:^|\\|)\\s*' + k + '\\s*=\\s*((?:\\[\\[[^\\]]*\\]\\]|\\{\\{[^}]*\\}\\}|[^|}])*)', 'i')) || [])[1]?.trim() || ''
  const nm = g('name'), l = nm.match(/\[\[([^\]|]+)\|?([^\]]*)\]\]/), so = nm.match(/sortname\|([^|}]+)\|([^|}]+)/)
  return { no: g('no'), nat: g('nat'), pos: g('pos'), name: l ? (l[2] || l[1]).trim() : so ? so[1] + ' ' + so[2] : nm, page: l ? l[1].trim() : so ? so[1] + ' ' + so[2] : null, note: g('other').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1') }
}).filter((p) => p.name)
const all = []
for (const s of slots) {
  const p = clubs.get(s.t), tx = strip(p?.revisions?.[0]?.slots.main.content || '')
  const secs = tx.split(/\n(?==+[^=])/).map((x) => ({ h: x.split('\n')[0].replace(/=/g, '').trim(), ps: players(x) })).filter((x) => x.ps.length >= 11)
  const pick = secs.find((x) => !/loan|under|reserve|U-?2|academy|women|youth|jong|retired|II/i.test(x.h)) || secs[0]
  s.page = p?.title; s.ts = p?.revisions?.[0]?.timestamp; s.squad = pick?.ps || []; s.sec = pick?.h; all.push(...s.squad)
}
console.log('klub', slots.length, 'oyunçu', all.length); console.log('PROBLEM', slots.filter((s) => s.squad.length < 20).map((s) => `${s.k} ${s.t} [${s.page}] ${s.squad.length} ${s.sec}`).join('\n'))
const bio = await pages(all.map((p) => p.page).filter(Boolean), { prop: 'revisions', rvprop: 'content', rvslots: 'main' })
for (const p of all) {
  const b0 = p.page && bio.get(p.page); p.got = !p.page || !!(b0 && (b0.missing || b0.invalid || b0.revisions))
  const t = p.page && bio.get(p.page)?.revisions?.[0]?.slots.main.content; if (!t) continue
  const l = t.match(/\|\s*height\s*=\s*(.*)/i)?.[1] || ''; let h = l.match(/(\d)[.,](\d\d)\s*(?:\|\s*)?m?\b/), n = h ? +h[1] * 100 + +h[2] : l.match(/(1[5-9]\d|20\d)\s*(?:\|\s*)?cm/) ? +l.match(/(1[5-9]\d|20\d)/)[1] : null
  if (!n) { const f = l.match(/(\d)\s*\|?\s*(?:ft|ft\s*\|)\s*\|?\s*(\d+)/) || l.match(/ft\s*=\s*(\d)\s*\|\s*in\s*=\s*(\d+)/); if (f) n = Math.round(+f[1] * 30.48 + +f[2] * 2.54) }
  if (n > 150 && n < 212) p.h = n
  const d = t.match(/birth[ _]date[^\n]*?\|\s*(?:[dm]f\s*=\s*\w+\s*\|\s*)?(\d{4})\s*\|\s*(\d+)\s*\|\s*(\d+)/i); if (d) p.dob = [d[1], d[2].padStart(2, 0), d[3].padStart(2, 0)].join('-')
  p.role = t.match(/\|\s*position\s*=\s*(.*)/i)?.[1].replace(/<[^>]*>.*?<\/[^>]*>|<[^>]*>|\{\{[^}]*\}\}/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').trim().slice(0, 80)
  p.caps = +(t.match(/\|\s*nationalcaps\d*\s*=\s*(\d+)(?![\s\S]*\|\s*nationalcaps\d*\s*=\s*\d)/i)?.[1] || 0)
}
writeFileSync(process.env.OFFLINE ? 'data/squads-partial.json' : 'data/squads.json', JSON.stringify(slots, null, 1)); console.log('BIO HAZIR', all.filter((p) => p.h).length)
const ent = new Map()
for (const c of chunk([...new Set(all.map((p) => bio.get(p.page)?.title).filter(Boolean))], 50)) { const j = await api('www.wikidata.org', { action: 'wbgetentities', sites: 'enwiki', titles: c.join('|'), props: 'claims|sitelinks', sitefilter: 'enwiki' }); for (const x of Object.values(j.entities)) if (x.sitelinks?.enwiki) ent.set(x.sitelinks.enwiki.title, x.claims || {}) }
const amt = (c, p) => { const v = c[p]?.map((x) => x.mainsnak.datavalue?.value).filter(Boolean).at(-1); if (!v) return null; let n = +v.amount; if (p === 'P2048' && n < 3) n *= 100; return Math.round(n) }
for (const p of all) { const c = ent.get(bio.get(p.page)?.title); if (!c) continue; p.w = amt(c, 'P2067'); p.h ||= amt(c, 'P2048'); p.dob ||= c.P569?.[0]?.mainsnak.datavalue?.value.time?.slice(1, 11) }
writeFileSync(process.env.OFFLINE ? 'data/squads-partial.json' : 'data/squads.json', JSON.stringify(slots, null, 1))
const c = (f) => all.filter(f).length; console.log({ all: all.length, h: c((p) => p.h), w: c((p) => p.w), dob: c((p) => p.dob), page: c((p) => p.page), role: c((p) => p.role) })
