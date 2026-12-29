// node cat/pk.mjs '<json fields>' — patch the Appearance editor's working copy (record at 0x8b3063c)
import { decodeRecord, applyRecord } from '../../tools/appearance.mjs'
const ws = new WebSocket('ws://127.0.0.1:8097/debugger', 'debugger.ppsspp.org'); const pend = new Map(); let n = 0
ws.onmessage = (m) => { const j = JSON.parse(m.data); if (j.ticket && pend.has(j.ticket)) { pend.get(j.ticket)(j); pend.delete(j.ticket) } }
const call = (event, args = {}) => new Promise((ok) => { const ticket = 't' + ++n; pend.set(ticket, ok); ws.send(JSON.stringify({ event, ticket, ...args })) })
await new Promise((ok) => { ws.onopen = ok })
const A = 0x8b3063c, r = Buffer.from((await call('memory.read', { address: A, size: 124 })).base64, 'base64')
console.log(r.subarray(32, 48).toString('latin1'), JSON.stringify(decodeRecord(r)).slice(0, 200))
applyRecord(r, JSON.parse(process.argv[2] || '{}')); await call('memory.write', { address: A + 88, base64: r.subarray(88, 124).toString('base64') }); ws.close(); process.exit(0)
