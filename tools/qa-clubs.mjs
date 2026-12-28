// Hazır data/clubs/*.json fayllarının müstəqil yoxlaması. Heç nəyi dəyişmir, yalnız oxuyur.
// node tools/qa-clubs.mjs  -> notes/qa-clubs.txt
import { readFileSync, existsSync, writeFileSync } from 'node:fs'
import { check } from './validate-club.mjs'
const TR = { Ø: 'O', ø: 'o', Æ: 'AE', æ: 'ae', ß: 'ss', Đ: 'D', đ: 'd', Ł: 'L', ł: 'l', ı: 'i', Þ: 'TH', þ: 'th', Ð: 'D', ð: 'd', Œ: 'OE', œ: 'oe' }
const norm = (s) => s.replace(/[ØøÆæßĐđŁłıÞþÐðŒœ]/g, (c) => TR[c]).normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase()
const slots = readFileSync('data/slots.txt', 'utf8').trim().split(/\r?\n/).map((l) => l.split('|'))
const ELITE = [78, 63, 80, 84, 81, 81, 80, 81, 83, 81, 80, 81, 80, 80, 74, 80, 74, 72, 74, 73, 77, 80, 83, 77, 76]
const LOW = [68, 58, 76, 78, 77, 76, 75, 75, 75, 76, 72, 72, 74, 74, 66, 77, 66, 67, 68, 70, 76, 70, 75, 71, 70]
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length
const out = [], seen = new Map(), summary = []
let done = 0, flags = 0
const today = new Date('2026-12-28')
for (const [k, title] of slots) {
  const f = `data/clubs/${k}.json`; if (!existsSync(f)) continue
  const L = [], flag = (m) => { L.push('  ! ' + m); flags++ }
  const e = check(k); if (e.length) { out.push(`${k} ${title}: VALIDATE FAIL: ${e.slice(0, 3).join('; ')}`); flags++; continue }
  const j = JSON.parse(readFileSync(f, 'utf8')); done++
  // giriş cədvəli
  const rows = existsSync(`data/in/${k}.md`) ? readFileSync(`data/in/${k}.md`, 'utf8').split(/\r?\n/).filter((l) => /^\d* ?\|/.test(l) || /^\S.* \| .* \| .* \| /.test(l)).map((l) => l.split('|').map((x) => x.trim())).filter((c) => c.length >= 9 && c[1] !== 'name').map((c) => ({ no: c[0], name: c[1], dob: c[5], h: c[6], w: c[7], note: c[9] || '' })) : []
  let est = 0, missing = []
  for (const p of j.players) {
    const n = norm(p.name), last = norm(p.name.split(' ').at(-1)), sh = norm(p.short.replace(/^[A-Z]\. /, ''))
    const r = rows.find((x) => norm(x.name) === n) || rows.find((x) => x.dob === p.dob && x.dob !== '-') || rows.find((x) => norm(x.name).includes(n) || n.includes(norm(x.name))) || rows.filter((x) => norm(x.name).endsWith(last)).find((x, _, a) => a.length === 1)
    if (!r) missing.push(p.short)
    else {
      if (r.h !== '-' && +r.h !== p.h) flag(`${p.short}: boy ${p.h}, Wikipedia ${r.h}`)
      if (r.dob !== '-' && r.dob !== p.dob) flag(`${p.short}: doğum ${p.dob}, Wikipedia ${r.dob}`)
      if (r.w !== '-' && +r.w !== p.w && p.wsrc === 'source') flag(`${p.short}: çəki ${p.w} "source", girişdə ${r.w}`)
      if (r.w === '-' && p.wsrc === 'source') flag(`${p.short}: çəki "source" yazılıb, amma girişdə çəki yoxdur`)
      if (/on loan (to|at)|loaned out/i.test(r.note)) flag(`${p.short}: qeyd "${r.note}" (icarəyə gedib?)`)
    }
    if (p.wsrc === 'est') est++
    if (!n.includes(sh) && !sh.split('').every((c) => n.includes(c))) flag(`${p.short}: qısa ad tam adla uyğun deyil (${p.name})`)
    const age = (today - new Date(p.dob)) / 31557600000; if (age < 16 || age > 41) flag(`${p.short}: yaş ${age.toFixed(1)}`)
    const bmi = p.w / (p.h / 100) ** 2; if (bmi < 20 || bmi > 26.5) flag(`${p.short}: ${p.h} sm / ${p.w} kq, BMI ${bmi.toFixed(1)} (${p.wsrc})`)
    const top = p.s.slice(0, 25).filter((v) => v >= 95).length; if (top) flag(`${p.short}: ${top} göstərici 95+ (${p.s.slice(0, 25).map((v, i) => v >= 95 ? i + ':' + v : '').filter(Boolean).join(' ')})`)
    if (p.pos !== 'GK') { if (p.pos === 'CB' && p.s[0] > 68) flag(`${p.short}: CB hücum ${p.s[0]}`); if (['CF', 'SS'].includes(p.pos) && p.s[1] > 58) flag(`${p.short}: ${p.pos} müdafiə ${p.s[1]}`); if (p.pos === 'CF' && p.s[0] < 68) flag(`${p.short}: CF hücum ${p.s[0]}`) }
    else if (p.s[0] !== 30) flag(`${p.short}: GK hücum ${p.s[0]}`)
    const key = n + '|' + p.dob; if (seen.has(key)) flag(`${p.short}: eyni oyunçu ${seen.get(key)} klubunda da var`); else seen.set(key, `${k} ${title}`)
  }
  if (missing.length) L.push(`  ? Wikipedia heyətində tapılmadı (${missing.length}): ${missing.join(', ')}`)
  // oxşar sətirlər
  const of = j.players.filter((p) => p.pos !== 'GK')
  for (let a = 0; a < of.length; a++) for (let b = a + 1; b < of.length; b++) { const d = avg(of[a].s.slice(0, 25).map((v, i) => Math.abs(v - of[b].s[i]))); if (d < 1.2) flag(`${of[a].short} və ${of[b].short} demək olar eynidir (orta fərq ${d.toFixed(2)})`) }
  // səviyyə
  const xi = j.xi.map((s) => j.players.find((p) => p.short === s)).filter((p) => p.pos !== 'GK'), m = ELITE.map((_, i) => avg(xi.map((p) => p.s[i]))), lv = avg(m)
  const spread = avg(ELITE.map((_, i) => { const v = xi.map((p) => p.s[i]), a = avg(v); return Math.sqrt(avg(v.map((x) => (x - a) ** 2))) }))
  if (lv > avg(ELITE) + 1.5) flag(`əsas heyətin ortası ${lv.toFixed(1)}; 2012-nin elit klubları ${avg(ELITE).toFixed(1)}`)
  if (lv < avg(LOW) - 4) flag(`əsas heyətin ortası ${lv.toFixed(1)}, çox aşağıdır`)
  const xg = j.xi.map((s) => j.players.find((p) => p.short === s).pos), cnt = (a) => xg.filter((x) => a.includes(x)).length
  if (cnt(['CB', 'SB', 'WB']) < 3 || cnt(['CB', 'SB', 'WB']) > 5 || cnt(['CB']) < 2 || cnt(['CF', 'SS', 'WF']) < 1) flag(`əsas heyət düzülüşü qəribədir: ${xg.join(' ')}`)
  summary.push([+k, title, j.team.name, j.players.length, est, lv, spread, L.filter((x) => x.startsWith('  !')).length])
  if (L.length) out.push(`${k} ${title} (${j.team.name}, ${j.players.length} oyunçu)`, ...L)
}
const head = [`Yoxlama: ${new Date().toISOString()}  hazır klub ${done}/126, xəbərdarlıq ${flags}`, `Miqyas: 2012 elit ortası ${avg(ELITE).toFixed(1)}, aşağı top-5 ortası ${avg(LOW).toFixed(1)}`, '', 'sıra  klub                              oyunçu  təxmini çəki  XI ortası  yayılma  xəbərdarlıq',
  ...summary.map((s) => `${String(s[0]).padStart(3)}   ${s[1].padEnd(32)}  ${String(s[3]).padStart(4)}  ${String(s[4]).padStart(10)}  ${s[5].toFixed(1).padStart(9)}  ${s[6].toFixed(1).padStart(7)}  ${String(s[7]).padStart(6)}`), '', '! = baxılmalı, ? = məlumat (yeni transfer ola bilər)', '']
writeFileSync('notes/qa-clubs.txt', [...head, ...out].join('\n') + '\n')
console.log(head.slice(0, 2).join('\n')); console.log('notes/qa-clubs.txt yazıldı')
