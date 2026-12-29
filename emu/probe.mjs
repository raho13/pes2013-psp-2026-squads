// Görünüş redaktorunu zondlamaq üçün: node probe.mjs "<əmrlər>"  (PPSSPP uzaqdan sazlayıcısı, dbg.mjs kimi)
// Əmrlər: düymə adları (cross, down, right, down*480 ...), wait:N, shot:fayl.png, rec, probe[:ad], sub:ad, cyc:ad
//   rec    redaktorun işlək yazısını (124 bayt) çap edir. REC=<hex ünvan> (standart 9283da8 = seçilmiş oyunçunun nüsxəsi;
//          Appearance ekranında 8b3063c daha dolğundur: butslar və aksesuarlar yalnız orada görünür), FROM=<bayt> (standart 84)
//   probe  kursorun durduğu sətirdə sağa basa-basa dövrü tamamlayır və dəyişən bit sahəsini + dəyərlər ardıcıllığını yazır
//   sub    cross ilə alt menyunu açır və dəyişiklik olmayan sətrə qədər hər sətri zondlayır
//   cyc    hər vəziyyətin şəklini <ad>_<i>.png kimi saxlayaraq sağa dövr edir
// Nəticələr probe.log faylına da əlavə olunur. Ünvanlar orijinal ISO + saxlanmış fayl olmayan profil üçündür.
import { writeFileSync, appendFileSync } from 'node:fs'
const ADDR = parseInt(process.env.REC || '9283da8', 16)
const ws = new WebSocket('ws://127.0.0.1:8097/debugger', 'debugger.ppsspp.org'); const pend = new Map(); let n = 0
ws.onmessage = (m) => { const j = JSON.parse(m.data); if (j.ticket && pend.has(j.ticket)) { pend.get(j.ticket)(j); pend.delete(j.ticket) } }
const call = (event, args = {}) => new Promise((ok) => { const ticket = 't' + ++n; pend.set(ticket, ok); ws.send(JSON.stringify({ event, ticket, ...args })); setTimeout(() => ok({ timeout: event }), 15000) })
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000))
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('no connection')) })
const rec = async () => Buffer.from((await call('memory.read', { address: ADDR, size: 124 })).base64, 'base64')
const press = async (b, t = 0.3) => { await call('input.buttons.press', { button: b, duration: 4 }); await sleep(t) }
const bitsOf = (list) => { const m = Buffer.alloc(124); for (const r of list) for (let i = 48; i < 124; i++) m[i] |= r[i] ^ list[0][i]; return m }
const fields = (m) => { const f = []; let cur = null; for (let b = 48 * 8; b < 124 * 8; b++) { if ((m[b >> 3] >> (b & 7)) & 1) { if (cur && b - cur[1] <= 2) cur[1] = b; else f.push(cur = [b, b]) } } return f }
const val = (r, [s, e]) => { let v = 0; for (let b = s; b <= e; b++) v |= ((r[b >> 3] >> (b & 7)) & 1) << (b - s); return v }
const out = (s) => { console.log(s); appendFileSync('probe.log', s + '\n') }
const shot = async (file) => { await sleep(0.8); call('cpu.stepping'); let st = false; for (let i = 0; i < 30 && !st; i++) { await sleep(0.2); st = (await call('cpu.status')).stepping } await sleep(0.5); const r = st ? await call('gpu.buffer.screenshot', { type: 'uri' }) : { nostep: 1 }; call('cpu.resume'); for (let i = 0; i < 30 && st; i++) { await sleep(0.2); st = (await call('cpu.status')).stepping } await sleep(0.3); if (r.uri) writeFileSync(file, Buffer.from(r.uri.split(',')[1], 'base64')); else console.log('shot', JSON.stringify(r).slice(0, 200)) }
for (const s of process.argv[2].split(';')) {
  const q = s.split(':'); if (!s) continue
  if (q[0] === 'wait') await sleep(+q[1])
  else if (q[0] === 'shot') await shot(s.slice(5))
  else if (q[0] === 'cyc') { const seen = []; const max = +(q[2] || 40); for (let i = 0; i < max; i++) { const r = await rec(); if (seen.some((x) => x.equals(r))) break; seen.push(r); out('cyc ' + q[1] + ' ' + i + ' hair=' + val(r, [736, 746]) + ' ' + r.subarray(88, 112).toString('hex') + ' ' + r.subarray(113).toString('hex')); await shot(q[1] + '_' + i + '.png'); await press(q[3] || 'right', 0.5) } }
  else if (q[0] === 'rec') out('rec ' + (await rec()).subarray(+(process.env.FROM || 84)).toString('hex'))
  else if (q[0] === 'probe' || q[0] === 'sub') {
   const probe = async (label) => {
    await press('right'); await press('left'); await sleep(0.3); const r0 = await rec(), R = [r0]; let wrapped = false, nR = 0, nL = 0, cyc = -1
    for (let i = 0; i < 300; i++) { await press('right'); const r = await rec(); if (r.equals(R.at(-1))) { await press('right', 0.5); const r2 = await rec(); if (r2.equals(r)) break; R.push(r2); nR++; continue } nR++; if (r.equals(r0)) { wrapped = true; break } if (R.some((x) => x.equals(r))) { wrapped = true; cyc = R.findIndex((x) => x.equals(r)); break } R.push(r) }
    const L = []
    if (!wrapped) { for (let i = 1; i < R.length; i++) await press('left'); let chk = await rec(); if (!chk.equals(r0)) { await sleep(0.6); chk = await rec() } if (!chk.equals(r0)) out('  !! did not return to start after right-run: ' + chk.subarray(84).toString('hex'))
      let prev = chk; for (let i = 0; i < 300; i++) { await press('left'); const r = await rec(); if (r.equals(prev)) { await press('left', 0.5); const r2 = await rec(); if (r2.equals(r)) break; L.push(r2); prev = r2; continue } if (r.equals(r0)) { wrapped = true; break } L.push(r); prev = r }
      if (!wrapped) for (let i = 0; i < L.length; i++) await press('right'); await sleep(0.4) }
    const end = await rec(), all = [...L.reverse(), ...R], m = bitsOf([r0, ...all]), F = fields(m)
    out(`probe ${label || ''}: ${cyc >= 0 ? 'CYCLE-TO-' + cyc + ' ' : ''}${wrapped ? 'WRAPS' : 'CLAMPS'} values=${all.length} startIndex=${L.length} restored=${end.equals(r0)}`)
    for (const f of F) out(`  byte ${f[0] >> 3} bit ${f[0] & 7} width ${f[1] - f[0] + 1} (bits ${f[0]}..${f[1]}): ` + all.map((r, i) => (i === L.length ? '[' + val(r, f) + ']' : val(r, f))).join(' '))
    if (F.some((f) => f[0] <= 746 && f[1] >= 736)) out('  HAIR code: ' + all.map((r, i) => (i === L.length ? '[' + val(r, [736, 746]) + ']' : val(r, [736, 746]))).join(' '))
    if (!F.length) out('  no change'); return F.length
   }
   if (q[0] === 'probe') await probe(q[1]); else { await press('cross', 0.8); for (let k = 1; k < 20; k++) { if (!(await probe(q[1] + '.r' + k))) break; await press('down', 0.45) } }
  }
  else { const [bn, du] = s.split('*'); if (du) { await call('input.buttons.press', { button: bn, duration: +du }); await sleep(du / 60 + 0.5) } else await press(s, 0.45) }
}
ws.close(); process.exit(0)
