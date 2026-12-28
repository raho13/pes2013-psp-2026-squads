// where every mn_ts_* / emblem atlas lives (per language CPK), size + hash; writes each distinct image
import { createHash } from 'node:crypto'
import { open, entries, unpackEntry, LBA } from './logo-ui.mjs'
import { decode } from './logo-tex.mjs'
import { png } from './faces.mjs'
const re = new RegExp(process.argv[2] ?? '^mn_ts|^mlpreset|^edit_01$'), seen = new Map()
for (const L of (process.argv[3] ?? 'E').split('')) { const { c, raw } = open(L)
  for (const f of c.files) { const d = raw(f.id), E = entries(d); E.forEach((e) => { if (!re.test(e.name)) return
    const u = unpackEntry(d, e), h = createHash('md5').update(u).digest('hex').slice(0, 8), next = Math.min(...E.map((x) => x.at).filter((x) => x > e.at), d.length), k = e.name + ' ' + h
    if (!seen.has(k)) { const t = decode(u, 0); seen.set(k, { t, at: [], hdr: u.subarray(8, 48).toString('hex'), full: e.full }); if (t && process.argv[4]) png(`notes/logos/${e.name}-${h}.png`, t.w, t.h, t.px) }
    seen.get(k).at.push(`${L}${f.id}[${e.k}]@${e.at} ${e.packed}/${next - e.at - 32}`) }) } }
for (const [k, v] of [...seen].sort()) console.log(k, v.t && `${v.t.w}x${v.t.h} f${v.t.fmt}`, v.full, v.hdr, v.at.join(', '))
