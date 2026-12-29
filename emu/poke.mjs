// node poke.mjs <LATIN AD> '<json sahələr>' — RAM-dakı bütün 124 baytlıq nüsxələrdə oyunçunun görünüş sahələrini dəyişir (tools/appearance.mjs adları).
// Edit Player siyahısında kursoru oyunçudan çəkib qaytaranda önizləmə yeni görünüşü göstərir: ISO yığmadan sınaq.
import { decodeRecord, applyRecord, validate } from '../tools/appearance.mjs'
const ws = new WebSocket('ws://127.0.0.1:8097/debugger', 'debugger.ppsspp.org'); const pend = new Map(); let n = 0
ws.onmessage = (m) => { const j = JSON.parse(m.data); if (j.ticket && pend.has(j.ticket)) { pend.get(j.ticket)(j); pend.delete(j.ticket) } }
const call = (event, args = {}) => new Promise((ok) => { const ticket = 't' + ++n; pend.set(ticket, ok); ws.send(JSON.stringify({ event, ticket, ...args })); setTimeout(() => ok({ timeout: event }), 15000) })
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('no connection')) })
const out = []; for (let o = 0; o < 0x1800000; o += 0x100000) out.push(Buffer.from((await call('memory.read', { address: 0x08800000 + o, size: 0x100000 })).base64, 'base64'))
const m = Buffer.concat(out), name = Buffer.alloc(16); name.write(process.argv[2], 'latin1'); const f = JSON.parse(process.argv[3] || '{}')
let p = -1, k = 0
while ((p = m.indexOf(name, p + 1)) >= 0) { const s = p - 32; const r = Buffer.from(m.subarray(s, s + 124)); if (r.readUInt16LE(0) !== name[0]) continue
  const before = decodeRecord(r); applyRecord(r, f); const w = await call('memory.write', { address: 0x08800000 + s + 88, base64: r.subarray(88, 124).toString('base64') })
  console.log((0x08800000 + s).toString(16), 'hair', before.hair, 'face', before.faceId, 'type', before.faceType, 'specialHair', before.specialHair, '->', r.subarray(88, 124).toString('hex'), w.event === 'error' ? JSON.stringify(w) : 'ok', validate(decodeRecord(r)).join('; ')); k++ }
console.log('copies patched', k); ws.close(); process.exit(0)
