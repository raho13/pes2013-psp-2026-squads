// Wikipedia/Wikidata API (açıq lisenziya), yavaş və keşlə
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
mkdirSync('data/cache', { recursive: true })
const H = { 'user-agent': 'squad-data-tool/1.0 (personal non-commercial use)' }
let last = 0
export async function api(host, params, body) {
  const q = new URLSearchParams({ format: 'json', formatversion: '2', ...params }).toString()
  const f = 'data/cache/' + createHash('md5').update(host + q).digest('hex') + '.json'
  if (existsSync(f)) return JSON.parse(readFileSync(f, 'utf8'))
  if (process.env.OFFLINE) return { query: { pages: [] }, entities: {} }
  for (let t = 0; t < 12; t++) {
    const w = last + 6100 - Date.now(); if (w > 0) await new Promise((r) => setTimeout(r, w)); last = Date.now()
    const u = `https://${host}/w/api.php?` + q, r = await fetch(u, { headers: H, signal: AbortSignal.timeout(60000) })
    console.log(new Date().toISOString().slice(11, 19), r.status, r.headers.get('retry-after') || '', q.length)
    if (r.ok) { const j = await r.json(); if (!j.error || j.error.code !== 'maxlag') { writeFileSync(f, JSON.stringify(j)); return j } }
    await new Promise((s) => setTimeout(s, ((Number(r.headers.get('retry-after')) || 5 * (t + 1)) + 2) * 1000))
  }
  throw new Error('API: ' + q.slice(0, 200))
}
export async function page(title) { const j = await api('en.wikipedia.org', { action: 'query', prop: 'revisions', rvprop: 'content|timestamp', rvslots: 'main', redirects: '1', titles: title }); const p = j.query?.pages?.[0]; return p?.revisions ? { title: p.title, ts: p.revisions[0].timestamp, text: p.revisions[0].slots.main.content } : null }
