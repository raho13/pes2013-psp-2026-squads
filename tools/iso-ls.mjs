import { openSync, readSync } from 'node:fs'
const fd = openSync(process.argv[2], 'r')
const read = (lba, n) => { const b = Buffer.alloc(n); readSync(fd, b, 0, n, lba * 2048); return b }
function walk(lba, size, path) {
  const d = read(lba, size)
  for (let i = 0; i < size; ) {
    const n = d[i]
    if (n === 0) { i = (Math.floor(i / 2048) + 1) * 2048; continue }
    const r = d.subarray(i, i + n); i += n
    const l = r.readUInt32LE(2), s = r.readUInt32LE(10), len = r[32]
    if (len === 1 && r[33] < 2) continue
    const p = path + '/' + r.toString('latin1', 33, 33 + len).split(';')[0]
    if (r[25] & 2) walk(l, s, p)
    else console.log(String(s).padStart(11), 'lba=' + l, read(l, 16).toString('hex'), p)
  }
}
const root = read(16, 2048).subarray(156, 190)
walk(root.readUInt32LE(2), root.readUInt32LE(10), '')
