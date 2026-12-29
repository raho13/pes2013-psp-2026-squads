// node cat.mjs <NAME> <spec.json> <out.png>  — visual catalogue: pokes each variant into the player's RAM copies,
// re-selects him in the Edit Player list, screenshots, crops the preview and builds one labelled contact sheet.
// spec.json: { base: {fields}, crop: [x,y,w,h], cols: N, scale: S, variants: [ {label:"12", f:{fields}} ... ] }
import { readFileSync, writeFileSync } from 'node:fs'
import zlib from 'node:zlib'
import { decodeRecord, applyRecord, validate } from '../tools/appearance.mjs'
const [, , NAME, SPEC, OUT] = process.argv
const spec = JSON.parse(readFileSync(SPEC, 'utf8'))
const ws = new WebSocket('ws://127.0.0.1:8097/debugger', 'debugger.ppsspp.org'); const pend = new Map(); let n = 0
ws.onmessage = (m) => { const j = JSON.parse(m.data); if (j.ticket && pend.has(j.ticket)) { pend.get(j.ticket)(j); pend.delete(j.ticket) } }
const call = (event, args = {}) => new Promise((ok) => { const ticket = 't' + ++n; pend.set(ticket, ok); ws.send(JSON.stringify({ event, ticket, ...args })); setTimeout(() => ok({ timeout: event }), 15000) })
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000))
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('no connection')) })
const press = async (b, t = 0.3) => { await call('input.buttons.press', { button: b, duration: 4 }); await sleep(t) }

// ---- minimal PNG
export function pngDecode(buf) {
  let p = 8, w, h, ct, idat = []
  while (p < buf.length) { const len = buf.readUInt32BE(p), type = buf.toString('latin1', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len); if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8) throw new Error('depth') } else if (type === 'IDAT') idat.push(d); p += 12 + len }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : (() => { throw new Error('ct ' + ct) })(), raw = zlib.inflateSync(Buffer.concat(idat)), st = w * bpp, px = Buffer.alloc(w * h * 3), cur = Buffer.alloc(st); let prev = Buffer.alloc(st)
  for (let y = 0; y < h; y++) { const f = raw[y * (st + 1)], row = raw.subarray(y * (st + 1) + 1, (y + 1) * (st + 1))
    for (let i = 0; i < st; i++) { const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0; let v = row[i]
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1; else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c }
      cur[i] = v & 255 }
    for (let x = 0; x < w; x++) { px[(y * w + x) * 3] = cur[x * bpp]; px[(y * w + x) * 3 + 1] = cur[x * bpp + 1]; px[(y * w + x) * 3 + 2] = cur[x * bpp + 2] }
    prev = Buffer.from(cur) }
  return { w, h, px }
}
const crcT = new Int32Array(256).map((_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c })
const crc = (b) => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0 }
export function pngEncode({ w, h, px }) {
  const raw = Buffer.alloc(h * (w * 3 + 1)); for (let y = 0; y < h; y++) px.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3)
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111', '.': '000000000000010', '-': '000000111000000', ' ': '000000000000000', ',': '000000000010100', '/': '001001010100100', ':': '000010000010000',
  A: '010101111101101', B: '110101110101110', C: '111100100100111', D: '110101101101110', E: '111100111100111', F: '111100111100100', G: '111100101101111', H: '101101111101101', I: '111010010010111', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '111101101101111', P: '111101111100100', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010' }
function text(img, x, y, s, k = 2) { for (const ch of String(s).toUpperCase()) { const g = FONT[ch] || FONT[' ']; for (let i = 0; i < 15; i++) if (g[i] === '1') for (let dy = 0; dy < k; dy++) for (let dx = 0; dx < k; dx++) { const X = x + (i % 3) * k + dx, Y = y + ((i / 3) | 0) * k + dy; if (X < img.w && Y < img.h) { const o = (Y * img.w + X) * 3; img.px[o] = 255; img.px[o + 1] = 255; img.px[o + 2] = 0 } } x += 4 * k } }

const shot = async () => { call('cpu.stepping'); let st = false; for (let i = 0; i < 30 && !st; i++) { await sleep(0.15); st = (await call('cpu.status')).stepping } await sleep(0.3); const r = st ? await call('gpu.buffer.screenshot', { type: 'uri' }) : {}; call('cpu.resume'); for (let i = 0; i < 30 && st; i++) { await sleep(0.15); st = (await call('cpu.status')).stepping } return r.uri ? pngDecode(Buffer.from(r.uri.split(',')[1], 'base64')) : null }

// ---- locate the record copies once
const out = []; for (let o = 0; o < 0x1800000; o += 0x100000) out.push(Buffer.from((await call('memory.read', { address: 0x08800000 + o, size: 0x100000 })).base64, 'base64'))
const m = Buffer.concat(out), name = Buffer.alloc(16); name.write(NAME, 'latin1')
const copies = []; let p = -1
while ((p = m.indexOf(name, p + 1)) >= 0) { const s = p - 32; if (m.readUInt16LE(s) !== name[0]) continue; copies.push({ addr: 0x08800000 + s, rec: Buffer.from(m.subarray(s, s + 124)) }) }
if (spec.block) { const pat = copies[0].rec.subarray(88, 124), rec = copies[0].rec; let q = -1; while ((q = m.indexOf(pat, q + 1)) >= 0) if (!copies.some((c) => c.addr === 0x08800000 + q - 88)) copies.push({ addr: 0x08800000 + q - 88, rec }) }
console.log('copies', copies.length, copies.map((c) => c.addr.toString(16)).join(' '), JSON.stringify(decodeRecord(copies[0].rec)))
const [cx, cy, cw, ch] = spec.crop, S = spec.scale || 1, cols = spec.cols || 8, V = spec.variants, rows = Math.ceil(V.length / cols), LH = 14
const sheet = { w: cols * cw * S, h: rows * (ch * S + LH), px: Buffer.alloc(cols * cw * S * rows * (ch * S + LH) * 3) }
const wait = spec.wait || 1.6
for (let i = 0; i < V.length; i++) {
  for (const c of copies) { const r = Buffer.from(c.rec); applyRecord(r, { ...(spec.base || {}), ...V[i].f }); const e = validate(decodeRecord(r)); if (e.length && i < 3) console.log('validate', V[i].label, e.join('; ')); await call('memory.write', { address: c.addr + 88, base64: r.subarray(88, 124).toString('base64') }) }
  await press(spec.away || 'down', spec.awayWait || 0.5); await press(spec.back || 'up', wait)
  const im = await shot(); if (!im) { console.log('no shot', V[i].label); continue }
  const ox = (i % cols) * cw * S, oy = ((i / cols) | 0) * (ch * S + LH)
  for (let y = 0; y < ch * S; y++) for (let x = 0; x < cw * S; x++) { const K = im.w / 480, sx = Math.round((cx + x / S) * K), sy = Math.round((cy + y / S) * K); if (sx >= im.w || sy >= im.h) continue; im.px.copy(sheet.px, ((oy + y) * sheet.w + ox + x) * 3, (sy * im.w + sx) * 3, (sy * im.w + sx) * 3 + 3) }
  text(sheet, ox + 2, oy + ch * S + 2, V[i].label)
  if (i % 10 === 0) console.log(i, V[i].label, im.w + 'x' + im.h)
}
writeFileSync(OUT, pngEncode(sheet)); console.log('wrote', OUT, sheet.w + 'x' + sheet.h)
if (spec.restore !== false) for (const c of copies) await call('memory.write', { address: c.addr + 88, base64: c.rec.subarray(88, 124).toString('base64') })
ws.close(); process.exit(0)
