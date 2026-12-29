// node tools/appearance-test.mjs — bit coverage, round trip over every original record, range check against the editor limits
import { openCpk } from './cpk.mjs'
import { inflateSync } from 'node:zlib'
import { FIELDS, decode, encode, decodeFace, encodeFace, decodeRecord, applyRecord, validate, hairParts, hairCode, HAIR_MAX } from './appearance.mjs'
const c = openCpk('original/pes2013.iso', 129328)
const load = (id) => { const raw = Buffer.from(c.raw(c.files.find((x) => x.id === id))), o = 0x20 + raw.readUInt32LE(0x28); return inflateSync(raw.subarray(o + 32, o + 32 + raw.readUInt32LE(o + 4))) }
// 1. every bit of 90..111 and 115..123 belongs to exactly one field
const own = new Map(); for (const [n, byte, bit, w] of FIELDS) for (let i = 0; i < w; i++) { const k = byte * 8 + bit + i; if (own.has(k)) throw new Error(`overlap ${n} / ${own.get(k)} at byte ${k >> 3} bit ${k & 7}`); own.set(k, n) }
for (const [lo, hi] of [[88, 111], [115, 123]]) for (let k = lo * 8; k < (hi + 1) * 8; k++) if (!own.has(k)) throw new Error(`uncovered byte ${k >> 3} bit ${k & 7}`)
// 2. hair code table is a bijection on 1..1044
for (let h = 1; h <= HAIR_MAX; h++) if (hairCode(hairParts(h)) !== h) throw new Error('hair ' + h)
if (hairParts(HAIR_MAX + 1) !== null) throw new Error('hair table too long')
// 3. round trip
let n = 0, over = {}, bad = 0
for (const id of [46, 47]) { const P = load(id); for (let i = 0; i < P.length / 124; i++) {
  const r = P.subarray(i * 124, i * 124 + 124), a = r.subarray(90, 112), b = r.subarray(115, 124)
  if (!encode(decode(a)).equals(a)) throw new Error(`#${id} rec ${i} block A`)
  if (!encodeFace(decodeFace(b)).equals(b)) throw new Error(`#${id} rec ${i} block B`)
  const copy = Buffer.from(r); copy.fill(0, 88, 112); copy.fill(0, 115, 124); if (!applyRecord(copy, decodeRecord(r)).equals(r)) throw new Error(`#${id} rec ${i} record`)
  n++; if (i && id === 47) { const e = validate(decodeRecord(r)); if (e.length) { bad++; for (const x of e) { const k = x.replace(/=\d+/, ''); over[k] = (over[k] || 0) + 1 } } }
} }
console.log(`round trip OK: ${n} records (#46 + #47), blocks 90..111 and 115..123`)
console.log(`original #47 records outside the editor ranges: ${bad}`, over)
// 4. hair table against codes read in the editor (Edit Player > Appearance, PPSSPP)
const H = (type, shape = 1, front = 1, volume = 1, darkness = 1, bandana = 0) => hairCode({ type, shape, front, volume, darkness, bandana })
const seen = [[H('Bald', 4), 4], [H('Crew Cut', 2), 25], [H('Crew Cut', 1, 5), 21], [H('Crew Cut', 1, 1, 1, 4), 8], [H('Short 1', 4), 103], [H('Short 2', 5), 144], [H('Short 2', 1, 10), 118], [H('Straight 1', 4), 460], [H('Straight 1', 1, 10), 235],
  [H('Straight 1', 1, 16), 253], [H('Straight 1', 1, 1, 3), 160], [H('Straight 1', 1, 1, 1, 1, 2), 156], [H('Straight 1', 4, 10, 3), 543], [H('Straight 2', 3), 628], [H('Straight 2', 1, 7), 592], [H('Curly 1', 4), 814], [H('Curly 1', 1, 7), 709],
  [H('Curly 2', 4), 901], [H('Curly 2', 1, 6), 875], [H('Curly 2', 1, 1, 2), 866], [H('Ponytail 1', 3), 937], [H('Ponytail 1', 1, 4), 922], [H('Ponytail 2', 1, 1, 3), 951], [H('Dreadlocks', 3), 1001], [H('Dreadlocks', 1, 4), 991], [H('Hairband', 3), 1021], [H('Hairband', 1, 6), 1014], [H('Special Hairstyles 1', 18), 1044]]
for (const [a, b] of seen) if (a !== b) throw new Error(`hair table: ${a} != ${b}`)
// 5. data/face-skin.json: every original "real face" player has the skin colour its face model belongs to
import { readFileSync } from 'node:fs'
const fs = JSON.parse(readFileSync('data/face-skin.json', 'utf8')), skinOf = new Map(fs.bySkin.flatMap((l, s) => l.map((N) => [N, s]))); let sp = 0
{ const P = load(47); for (let i = 1; i < P.length / 124; i++) { const o = decodeRecord(P.subarray(i * 124, i * 124 + 124)); if (!o.specialHair) continue; sp++; if (skinOf.get(o.faceId) !== o.skin || o.hair !== o.faceId || o.faceType !== 2) throw new Error('face/skin ' + i) } }
console.log(`hair table OK (${seen.length} editor readings); face-skin table OK for ${sp} pre-made-face players (${skinOf.size} face ids)`)
