// Sınaq ISO-su: Tello (indeks 3459) -> Lamine Yamal. Orijinal ISO yalnız oxunur.
import { copyFileSync, existsSync, openSync, readSync, writeSync, closeSync, statSync } from 'node:fs'
import { deflateSync, inflateSync } from 'node:zlib'
import { openCpk } from './cpk.mjs'
const src = 'original/pes2013.iso', out = 'build/pes2026-test-yamal-v2.iso', lba = 129328, IDX = 3459
const DATA = 112, CSIZE = 0x54, USIZE = 0x58
// 54..79 bacarıqlar (təxmini, PES şkalası)
const STATS = [88, 40, 78, 82, 86, 91, 85, 94, 95, 90, 86, 82, 86, 82, 84, 80, 88, 82, 90, 60, 70, 94, 82, 82, 78, 50]
const FACE = 1757 // xüsusi üz nömrəsi (Varane): üz #1560+N, saç #4027+N
function edit(p) {
  p.fill(0, 0, 48); p.write('L. YAMAL', 0, 'utf16le'); p.write('YAMAL', 32, 'latin1')
  STATS.forEach((v, i) => { p[54 + i] = (p[54 + i] & 0x80) | v })
  p[87] |= 1                              // sol ayaq
  p[88] = (p[88] & 0xc0) | (180 - 148)    // boy
  p[113] = (p[113] & 0xc1) | ((19 - 15) << 1) // yaş
  p[115] = (p[115] & 0xf8) | 2            // dəri rəngi
  p[99] = 0x40                            // xüsusi üz aktivdir
  p[100] = 0x0f | ((FACE & 15) << 4); p[101] = (p[101] & 0x80) | (FACE >> 4)
}
if (existsSync(out)) throw new Error(out + ' artıq var')
const c = openCpk(src, lba), plan = []
for (const id of [46, 47]) {
  const f = c.files.find((x) => x.id === id), raw = Buffer.from(c.raw(f)), old = raw.readUInt32LE(CSIZE)
  const db = inflateSync(raw.subarray(DATA, DATA + old)), p = db.subarray(IDX * 124, IDX * 124 + 124)
  if (db.length !== raw.readUInt32LE(USIZE) || p.toString('latin1', 32, 38) !== 'TELLO\0') throw new Error('gözlənilməz baza #' + id)
  edit(p)
  const z = [8, 9].flatMap((memLevel) => [0, 1].map((strategy) => deflateSync(db, { level: 9, memLevel, strategy }))).sort((a, b) => a.length - b.length)[0]
  console.log(`#${id} old=${old} new=${z.length}`)
  if (z.length > old) throw new Error('sığmır')
  raw.fill(0, DATA, DATA + old); z.copy(raw, DATA); raw.writeUInt32LE(z.length, CSIZE)
  plan.push({ id, off: lba * 2048 + f.off, raw, db })
}
copyFileSync(src, out)
const fd = openSync(out, 'r+'); for (const p of plan) writeSync(fd, p.raw, 0, p.raw.length, p.off); closeSync(fd)
const v = openCpk(out, lba)
for (const p of plan) {
  const r = v.raw(v.files.find((x) => x.id === p.id)), d = inflateSync(r.subarray(DATA, DATA + r.readUInt32LE(CSIZE)))
  if (!d.equals(p.db)) throw new Error('yoxlama düşdü #' + p.id)
}
// Bütün ISO-nu müqayisə et: fərq yalnız iki faylın içində olmalıdır
const a = openSync(src, 'r'), b = openSync(out, 'r'), n = 1 << 20, A = Buffer.alloc(n), B = Buffer.alloc(n), size = statSync(src).size
if (statSync(out).size !== size) throw new Error('ölçü fərqlidir')
let diff = 0, bad = 0
for (let o = 0; o < size; o += n) {
  const k = readSync(a, A, 0, n, o); readSync(b, B, 0, n, o)
  if (!A.equals(B)) for (let i = 0; i < k; i++) if (A[i] !== B[i]) { diff++; if (!plan.some((p) => o + i >= p.off && o + i < p.off + p.raw.length)) bad++ }
}
console.log({ size, diff, bad }); if (bad) process.exit(1)
