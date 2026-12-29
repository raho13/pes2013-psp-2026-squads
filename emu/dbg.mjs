// PPSSPP uzaqdan sazlayıcısı: node dbg.mjs "wait:5;cross;shot:a.png;status;disasm:0881d9c8:40;bp:0881d9c8;waitstep:30;regs;bt;resume"
import { writeFileSync } from 'node:fs'
const ws = new WebSocket('ws://127.0.0.1:8097/debugger', 'debugger.ppsspp.org'); const pend = new Map(); let n = 0, logs = 0, stepped = null
ws.onmessage = (m) => { const j = JSON.parse(m.data); if (j.event === 'cpu.stepping') stepped = j; if (j.ticket && pend.has(j.ticket)) { pend.get(j.ticket)(j); pend.delete(j.ticket) } else if (j.event === 'error' || (j.event === 'log' && j.level <= 2 && logs++ < 4)) console.log('EV', JSON.stringify(j).slice(0, 400)) }
const call = (event, args = {}) => new Promise((ok) => { const ticket = 't' + ++n; pend.set(ticket, ok); ws.send(JSON.stringify({ event, ticket, ...args })); setTimeout(() => ok({ timeout: event }), 8000) })
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000)), hx = (v) => (v >>> 0).toString(16).padStart(8, '0')
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('qoşulmadı')) })
for (const s of process.argv[2].split(';')) {
  const q = s.split(':')
  if (q[0] === 'wait') await sleep(+q[1])
  else if (q[0] === 'shot') { const was = (await call('cpu.status')).stepping; if (!was) { await call('cpu.stepping'); await sleep(0.3) } const r = await call('gpu.buffer.screenshot', { type: 'uri' }); if (!was) await call('cpu.resume'); if (r.uri) writeFileSync(s.slice(5), Buffer.from(r.uri.split(',')[1], 'base64')); else console.log('shot', JSON.stringify(r).slice(0, 200)) }
  else if (s === 'status') console.log(JSON.stringify(await call('game.status')), JSON.stringify(await call('cpu.status')), 'logs', logs)
  else if (q[0] === 'read') { const r = await call('memory.read', { address: parseInt(q[1], 16), size: +q[2] }); console.log(q[1], r.base64 ? Buffer.from(r.base64, 'base64').toString('hex') : JSON.stringify(r)) }
  else if (q[0] === 'str') { const r = await call('memory.readString', { address: parseInt(q[1], 16) }); console.log(q[1], JSON.stringify(r.value ?? r)) }
  else if (q[0] === 'disasm') { const r = await call('memory.disasm', { address: parseInt(q[1], 16), count: +q[2] }); for (const l of r.lines || [r]) console.log(l.address ? hx(l.address) + ' ' + l.name + ' ' + l.params + (l.function ? '   ; ' + l.function : '') : JSON.stringify(l)) }
  else if (q[0] === 'bp') console.log('bp', JSON.stringify(await call('cpu.breakpoint.add', { address: parseInt(q[1], 16), enabled: true })).slice(0, 120))
  else if (q[0] === 'bpdel') await call('cpu.breakpoint.remove', { address: parseInt(q[1], 16) })
  else if (q[0] === 'waitstep') { stepped = null; for (let i = 0; i < +q[1] * 10 && !stepped; i++) await sleep(0.1); console.log('step', JSON.stringify(stepped)) }
  else if (s === 'regs') { const r = await call('cpu.getAllRegs'); const c = r.categories?.[0]; console.log(c ? c.registerNames.map((nm, i) => nm + '=' + hx(c.uintValues[i])).join(' ') : JSON.stringify(r).slice(0, 300)) }
  else if (s === 'bt') { const r = await call('hle.backtrace'); console.log((r.frames || []).map((f) => hx(f.entry) + '@' + hx(f.pc)).join(' <- ') || JSON.stringify(r).slice(0, 300)) }
  else if (s === 'resume') await call('cpu.resume')
  else if (s === 'step') await call('cpu.stepping')
  else { const [bn, du] = s.split('*'); const r = await call('input.buttons.press', { button: bn, duration: +(du || 6) }); if (r.event === 'error') console.log(s, JSON.stringify(r)); await sleep(0.4 + (du ? du / 60 : 0)) }
}
ws.close()
