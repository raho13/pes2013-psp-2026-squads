// node tools/patch.mjs make  <original.iso> <new.iso> <out.ppf>  — PPF 3.0 patch holding only the changed bytes
// node tools/patch.mjs apply <original.iso> <patch.ppf> <out.iso> — never touches the original, writes a separate file
import { createHash } from 'node:crypto'
import { copyFileSync, createReadStream, existsSync, openSync, readFileSync, readSync, writeSync, closeSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
const SRC = '7c5ff6ecd638b0840d5f3d132725b280cd859e347b7368acd78bc0d44111868b', HEAD = 60, GAP = 8
const [mode, a, b, out] = process.argv.slice(2)
const die = (m) => { console.error(m); process.exit(1) }
const sha = async (f) => { const h = createHash('sha256'); for await (const c of createReadStream(f, { highWaterMark: 1 << 22 })) h.update(c); return h.digest('hex') }
if (!['make', 'apply'].includes(mode) || !out) die('usage: patch.mjs make <original.iso> <new.iso> <out.ppf> | apply <original.iso> <patch.ppf> <out.iso>')
for (const f of [a, b]) if (!existsSync(f)) die('file not found: ' + f)
if (existsSync(out)) die(out + ' already exists, not overwriting')
if (await sha(a) !== SRC) die('Wrong original ISO: expected ULES01575 with SHA-256 ' + SRC)
if (mode === 'make') {
  const size = statSync(a).size; if (statSync(b).size !== size) die('sizes differ')
  const fa = openSync(a, 'r'), fb = openSync(b, 'r'), n = 1 << 22, A = Buffer.alloc(n), B = Buffer.alloc(n), recs = []; let diff = 0
  const put = (o, d) => { for (let i = 0; i < d.length; i += 255) { const s = d.subarray(i, i + 255), r = Buffer.alloc(9 + s.length); r.writeBigUInt64LE(BigInt(o + i)); r[8] = s.length; s.copy(r, 9); recs.push(r) } }
  for (let o = 0; o < size; o += n) {
    const k = readSync(fa, A, 0, n, o); if (readSync(fb, B, 0, n, o) !== k) die('read error')
    if (A.equals(B)) continue
    let s = -1, e = -1
    for (let i = 0; i < k; i++) if (A[i] !== B[i]) { diff++; if (s >= 0 && i - e > GAP) { put(o + s, B.subarray(s, e + 1)); s = i } else if (s < 0) s = i; e = i }
    if (s >= 0) put(o + s, B.subarray(s, e + 1))
  }
  closeSync(fa); closeSync(fb)
  const h = Buffer.alloc(HEAD); h.write('PPF30'); h[5] = 2; h.write('PES 2013 PSP ULES01575 -> 2026/27'.padEnd(50), 6, 'latin1') // no blockcheck, no undo data
  writeFileSync(out, Buffer.concat([h, ...recs])); console.log({ changedBytes: diff, records: recs.length, patchSize: statSync(out).size })
} else {
  const p = readFileSync(b); if (p.toString('latin1', 0, 5) !== 'PPF30' || p[57] || p[58]) die('only PPF 3.0 patches made by this script are supported')
  const size = statSync(a).size, recs = []
  for (let i = HEAD; i < p.length;) { const o = i + 9 <= p.length ? Number(p.readBigUInt64LE(i)) : -1, l = p[i + 8]; if (o < 0 || !l || o + l > size || i + 9 + l > p.length) die('patch is damaged'); recs.push([o, i + 9, l]); i += 9 + l }
  copyFileSync(a, out)
  try { const fd = openSync(out, 'r+'); for (const [o, i, l] of recs) writeSync(fd, p, i, l, o); closeSync(fd) } catch (e) { unlinkSync(out); throw e }
  console.log('done:', out, '\nSHA-256', await sha(out))
}
