// Yığılmış ISO-nu sıfırdan oxuyub data/ ilə tutuşdurur
import { readFileSync, existsSync } from 'node:fs'
import { inflateSync } from 'node:zlib'
import { openCpk } from './cpk.mjs'
import { slotOf } from './kitmap.mjs'
import { POS, NAT } from './schema.mjs'
const iso = process.argv[2], c = openCpk(iso, 129328), o = openCpk(iso, 56560); let bad = 0, n = 0
const say = (m) => { if (bad++ < 25) console.log('SƏHV', m) }
for (const id of [46, 47]) {
  const raw = c.raw(c.files.find((f) => f.id === id)), S = Array.from({ length: 7 }, (_, i) => { const q = 0x20 + raw.readUInt32LE(0x28 + 4 * i), d = inflateSync(raw.subarray(q + 32, q + 32 + raw.readUInt32LE(q + 4))); if (d.length !== raw.readUInt32LE(q + 8)) say('ölçü ' + i); return d })
  const cmp = (p, i, w) => { n++; const r = S[0].subarray(i * 124, i * 124 + 124), u = r.toString('utf16le', 0, 32).split('\0')[0], l = r.toString('latin1', 32, 48).split('\0')[0]; const ok = u === p.short && l === p.short && p.s.every((v, j) => (r[54 + j] & 127) === v) && (r[88] & 63) + 148 === p.h && (r[89] & 127) === p.w && r[53] >> 4 === POS[p.pos] && (r[52] & 1) === (p.foot === 'L' ? 1 : 0) && r[112] === NAT[p.nat]; if (!ok) say(w + ' ' + p.short + ' ' + l) }
  const seen = new Map()
  for (let k = 0; k < 126; k++) { const j = JSON.parse(readFileSync(`data/clubs/${k}.json`, 'utf8')), by = new Map(j.players.map((p) => [p.no, p])); let cnt = 0; for (let q = 0; q < 32; q++) { const i = S[2].readUInt16LE((slotOf(k) * 32 + q) * 2), no = S[4][slotOf(k) * 32 + q]; if (!i) { if (no !== 255) say('boş nömrə'); continue } cnt++; if (seen.has(i)) say('təkrar indeks ' + i); seen.set(i, k); const p = by.get(no + 1); if (!p) { say(`klub ${k} no ${no + 1}`); continue } if (q < 11 !== j.xi.includes(p.short)) say('XI ' + k + p.short); if (!q && p.pos !== 'GK') say('GK ' + k); cmp(p, i, 'klub ' + k) } if (cnt !== j.players.length) say('say ' + k) }
  for (let t = 0; t < 60; t++) if (existsSync(`data/nations/${t}.json`)) { const j = JSON.parse(readFileSync(`data/nations/${t}.json`, 'utf8')); for (let q = 0; q < 23; q++) { const e = j.players.find((p) => p.no === S[3][t * 23 + q] + 1); if (!e) { say('milli no ' + t); continue } let p = e; if (e.ref) { const [k, ...s] = e.ref.split(':'); p = JSON.parse(readFileSync(`data/clubs/${k}.json`, 'utf8')).players.find((x) => x.short === s.join(':')) } if (q < 11 !== !!e.xi) say('milli XI ' + t); cmp(p, S[1].readUInt16LE((t * 23 + q) * 2), 'milli ' + t) } }
}
const b = o.get(o.files.find((f) => f.id === 17)), z = [], P = (i) => { const v = b.readUInt32LE(i) - 0x08bc1800; return b.toString('utf8', v, b.indexOf(0, v)) }
for (let i = b.length - 8; i > 0; i -= 4); const at = b.indexOf('PES UNITED'); for (let i = 0; i + 4 < b.length; i += 4) { const v = b.readUInt32LE(i) - 0x08bc1800; if (v >= 1600 && v < at && b[v - 1] === 0) z.push(P(i)) }
console.log('yoxlanan', n, 'səhv', bad, '\nadlar', z.length, z.filter((_, i) => i % 2 === 0).join('|'))
process.exit(bad ? 1 : 0)
