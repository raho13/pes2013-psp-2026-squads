// data/clubs/*.json (və data/nations/*.json) -> yeni ISO. node tools/build.mjs <çıxış.iso> [--dry]
import { copyFileSync, existsSync, openSync, readSync, writeSync, closeSync, statSync, readFileSync, writeFileSync } from 'node:fs'
import { deflate, inflateSync } from 'node:zlib'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'
import { Worker } from 'node:worker_threads'
import { openCpk, unpack } from './cpk.mjs'
import { check } from './validate-club.mjs'
import { slotOf, clubAt } from './kitmap.mjs'
import { STATS, POS, POSBIT, NAT } from './schema.mjs'
import { applyRecord, decodeRecord, validate } from './appearance.mjs'
const src = 'original/pes2013.iso', T = 129328, O = 56560, out = process.argv[2], dry = process.argv.includes('--dry')
const PN = Object.fromEntries(Object.entries(POS).map(([a, b]) => [b, a])), NEW = new Set(readFileSync('data/slots.txt', 'utf8').split('\n').filter((l) => /\|new/.test(l)).map((l) => +l.split('|')[0]))
const c = openCpk(src, T), file = (id) => c.files.find((f) => f.id === id)
const load = (id) => { const f = file(id), raw = Buffer.from(c.raw(f)), n = raw.readUInt32LE(0x20), sec = []; for (let i = 0; i < n; i++) { const o = 0x20 + raw.readUInt32LE(0x28 + 4 * i); sec.push({ head: raw.subarray(o, o + 32), data: inflateSync(raw.subarray(o + 32, o + 32 + raw.readUInt32LE(o + 4))) }) } return { id, f, raw, sec } }
const dbs = [load(46), load(47)], base = dbs[0].sec, P0 = Buffer.from(base[0].data), nP = P0.length / 124
const R = (i) => P0.subarray(i * 124, i * 124 + 124), lat = (i) => R(i).toString('latin1', 32, 48).split('\0')[0], posOf = (i) => PN[R(i)[53] >> 4]
const sq = (b, k, w) => Array.from({ length: w }, (_, j) => b.readUInt16LE((k * w + j) * 2))
const oldC = Array.from({ length: 139 }, (_, k) => sq(base[2].data, k, 32)), oldN = Array.from({ length: 75 }, (_, k) => sq(base[1].data, k, 23))
// 1. oyunçular
const clubs = {}, errs = []
for (let k = 0; k < 126; k++) { if (!existsSync(`data/clubs/${k}.json`)) { errs.push(k + ' yoxdur'); continue } const e = check(k); if (e.length) errs.push(k + ': ' + e[0]); else clubs[k] = JSON.parse(readFileSync(`data/clubs/${k}.json`, 'utf8')) }
if (errs.length) { console.log('XƏTALI KLUBLAR', errs.length, errs.join(' | ')); if (!dry) process.exit(1) }
const lock = new Set([...oldC.slice(126).flat(), ...oldN.slice(60).flat(), 0]) // uydurma və klassik komandalar
const clubIdx = new Set(oldC.slice(0, 126).flat()), avail = new Set(); for (let i = 1; i < nP; i++) if (!lock.has(i) && clubIdx.has(i)) avail.add(i)
const natOnly = new Set(oldN.slice(0, 60).flat().filter((i) => !lock.has(i) && !clubIdx.has(i))); for (let i = 1; i < nP; i++) if (!lock.has(i) && !clubIdx.has(i) && !natOnly.has(i)) avail.add(i)
const norm = (s) => s.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase(), grp = (p) => p === 'GK' ? 0 : ['CB', 'SB', 'WB'].includes(p) ? 1 : ['DMF', 'CMF', 'SMF', 'AMF'].includes(p) ? 2 : 3
// real görünüş: data/looks/{clubs,nations}/K.json (mənbə ilə eyni sıra), oyun dəyərlərinə çevirmə cədvəli: data/look-map.json
const LM = existsSync(process.env.LOOKMAP || 'data/look-map.json') ? JSON.parse(readFileSync(process.env.LOOKMAP || 'data/look-map.json', 'utf8')) : null
const looks = (d, k) => existsSync(`data/looks/${d}/${k}.json`) ? JSON.parse(readFileSync(`data/looks/${d}/${k}.json`, 'utf8')) : []
const people = Object.entries(clubs).flatMap(([k, j]) => { const L = looks('clubs', k); return j.players.map((p, i) => ({ ...p, club: +k, look: L[i] })) })
const nations = {}; for (let n = 0; n < 60; n++) if (existsSync(`data/nations/${n}.json`)) nations[n] = JSON.parse(readFileSync(`data/nations/${n}.json`, 'utf8'))
const byRef = new Map(people.map((p) => [p.club + ':' + p.short, p]))
for (const n in nations) { const L = looks('nations', n); nations[n].players.forEach((e, i) => { if (!e.ref) { e.o = { ...e, club: -1, look: L[i] }; people.push(e.o) } }) }
// 2. eyni adam bazada varmı: soyad + millət + yaş
const byName = new Map(); for (let i = 1; i < nP; i++) if (!lock.has(i)) { const k = norm(lat(i)); (byName.get(k) || byName.set(k, []).get(k)).push(i) }
const age12 = (i) => ((R(i)[113] >> 1) & 31) + 15
let same = 0
for (const p of people) {
  p.code = NAT[p.nat]; const y = +p.dob.slice(0, 4), a = 2012 - y; if (a < 15) continue
  const keys = [p.short, p.name, p.name.split(' ').slice(1).join(' '), p.name.split(' ').at(-1), p.name[0] + p.name.split(' ').slice(1).join('')].map(norm)
  for (const q of keys) { const i = (byName.get(q) || []).find((i) => !p.idx && (avail.has(i) || natOnly.has(i)) && R(i)[112] === p.code && Math.abs(age12(i) - a) <= 1 && (grp(posOf(i)) === 0) === (p.pos === 'GK')); if (i) { p.idx = i; p.same = true; avail.delete(i); natOnly.delete(i); same++; break } }
}
// 3. şablon: eyni millət + mövqe, sonra yaxın
const rank = (p, i) => (R(i)[112] === p.code ? 0 : 4) + (posOf(i) === p.pos ? 0 : grp(posOf(i)) === grp(p.pos) ? 1 : 3)
const pool = [...avail], used = new Set(), buck = new Map()
for (const i of pool) for (const key of [`${R(i)[112]}|${posOf(i)}`, `${R(i)[112]}|g${grp(posOf(i))}`, `*|${posOf(i)}`, `*|g${grp(posOf(i))}`, `${R(i)[112]}|*`, '*']) (buck.get(key) || buck.set(key, []).get(key)).push(i)
const natPool = [...natOnly]
for (const pass of [0, 1, 2, 3, 4, 5]) for (const p of people) {
  if (p.idx) continue
  const key = [`${p.code}|${p.pos}`, `${p.code}|g${grp(p.pos)}`, `${p.code}|*`, `*|${p.pos}`, `*|g${grp(p.pos)}`, '*'][pass], b = buck.get(key) || []
  while (b.length) { const i = b.shift(); if (!used.has(i)) { used.add(i); avail.delete(i); p.idx = i; break } }
}
for (const p of people) if (!p.idx) { const i = natPool.shift(); if (!i) throw new Error('yazı çatmır'); natOnly.delete(i); p.idx = i }
// 4. yazma
const CARD = Array.from({ length: 13 }, (_, j) => 66 + j)
const GEN = new Map([[-1, []]]); for (let i = 1; i < nP; i++) if (!(R(i)[99] & 0x40)) { GEN.get(-1).push(i); const k = R(i)[112]; (GEN.get(k) || GEN.set(k, []).get(k)).push(i) }
// üz quruluşu (115–123) üçün donor: orijinalda "Build" üzlü, eyni dəri rəngli (mümkünsə eyni millətdən) oyunçu
const BG = new Map(); for (let i = 1; i < nP; i++) { const o = decodeRecord(R(i)); if (o.faceType === 0 && !o.specialHair) for (const k of [o.skin + '|' + R(i)[112], '' + o.skin]) (BG.get(k) || BG.set(k, []).get(k)).push(i) }
const EA = new Set(['JPN', 'KOR', 'PRK', 'CHN']), pick = (a, p, salt) => a[((p.idx * 7919 + salt * 104729) >>> 0) % a.length]
const looked = new Set()
function write(b, p) {
  const r = b.subarray(p.idx * 124, p.idx * 124 + 124)
  r.fill(0, 0, 48); r.write(p.short, 0, 'utf16le'); r.write(p.short, 32, 'latin1')
  p.s.forEach((v, i) => { r[54 + i] = (r[54 + i] & 0x80) | v })
  r[53] = (r[53] & 15) | (POS[p.pos] << 4); for (let o = 54; o <= 65; o++) r[o] &= 127
  for (const x of [p.pos, ...p.alt]) if (x === p.pos || (x !== 'GK' && p.pos !== 'GK')) r[POSBIT[x]] |= 128
  if (!p.same) for (const o of CARD) r[o] &= 127
  r[52] = (r[52] & 0xfe) | (p.foot === 'L' ? 1 : 0); r[88] = (r[88] & 0xc0) | (p.h - 148); r[89] = (r[89] & 0x80) | p.w
  const dob = new Date(p.dob), age = Math.floor((new Date('2026-12-28') - dob) / 31557600000); r[113] = (r[113] & 0xc1) | (Math.max(0, Math.min(31, age - 15)) << 1); r[112] = p.code
  // Xüsusi üz silinəndə görünüş blokunun (90–111) qalan baytları "adi üz" üçün etibarsız qalır və oyun model yükləyərkən çökür
  // (2026-12-28, PPSSPP-də yoxlanıb). Ona görə blok bütövlükdə orijinaldakı adi üzlü oyunçudan (mümkünsə eyni millətdən) götürülür.
  if (!p.same && r[99] & 0x40) { const pool = GEN.get(p.code) || GEN.get(-1); R(pool[(p.idx * 7919) % pool.length]).copy(r, 90, 90, 112) }
  // Real görünüş (2026-12-29): dəri, saç, saç rəngi, saqqal. Üz "Build" tipinə keçirilir, forması eyni dəri rəngli donordan gəlir.
  if (!p.same && p.look && LM) {
    const L = p.look, sk = EA.has(p.nat) && L.skin <= 3 ? 1 : L.skin === 2 ? 0 : LM.skin[L.skin], dark = sk === 2 || sk === 5 || sk === 3, d = BG.get(sk + '|' + p.code) || BG.get('' + sk)
    if (d) R(pick(d, p, 1)).copy(r, 115, 115, 124)
    const [hairR, hairG, hairB] = pick(LM.hairRGB[L.hcol], p, 2)
    applyRecord(r, { skin: sk, faceType: 0, faceId: 0, specialHair: 0, hair: pick(L.hair === 'afro' ? LM.hair.afro.filter((c) => c !== 1041) : LM.hair[L.hair], p, 3), hairColour: 62, hairR, hairG, hairB, beardType: pick(L.beard === 'stubble' && dark ? [115, 107] : LM.beard[L.beard], p, 4), beardColour: L.hcol === 'grey' ? LM.beardColour.grey : L.hcol === 'bleached' ? (dark ? LM.beardColour.bleachedDarkSkin : LM.beardColour.bleached) : LM.beardColour.default })
    const e = validate(decodeRecord(r)).filter((x) => !/^(height|weight)=/.test(x)); if (e.length) throw new Error(p.short + ': ' + e.join('; '))
    looked.add(p.idx)
  }
}
for (const d of dbs) for (const p of people) write(d.sec[0].data, p)
// 5. heyətlər
const near = (a, b) => a === b ? 0 : (a === 'GK') !== (b === 'GK') ? 99 : grp(a) === grp(b) ? 1 : Math.abs(grp(a) - grp(b)) * 3
function order(xi, pat) { const left = [...xi], res = []; const idx = pat.map((q, i) => i); for (const lim of [0, 1, 3, 6, 99]) for (const i of idx) { if (res[i]) continue; const j = left.findIndex((p) => Math.min(near(p.pos, pat[i]), ...p.alt.map((a) => near(a, pat[i]) + .5)) <= lim + (lim ? .5 : 0)); if (j >= 0) res[i] = left.splice(j, 1)[0] } return res }
for (const d of dbs) for (const k in clubs) {
  const j = clubs[k], ps = people.filter((p) => p.club === +k), xi = j.xi.map((s) => ps.find((p) => p.short === s)), pat = oldC[slotOf(k)].slice(0, 11).map(posOf)
  const L = [...order(xi, pat), ...ps.filter((p) => !xi.includes(p)).sort((a, b) => (b.pos === 'GK') - (a.pos === 'GK'))]
  for (let q = 0; q < 32; q++) { d.sec[2].data.writeUInt16LE(L[q]?.idx || 0, (slotOf(k) * 32 + q) * 2); d.sec[4].data[slotOf(k) * 32 + q] = L[q] ? L[q].no - 1 : 255 }
}
const W = { GK: [25, 25, 6, 1], CB: [1, 2, 19, 24], SB: [1, 3, 4, 12], DMF: [1, 10, 24, 3], CMF: [10, 0, 1, 12], SMF: [8, 9, 4, 0], AMF: [10, 8, 22, 0], WF: [8, 9, 4, 0], SS: [0, 14, 8, 22], CF: [0, 14, 16, 6], WB: [1, 3, 4, 12] }
const oldNat = new Set(oldN.slice(0, 60).flat()) // doldurucu heç bir millinin köhnə heyətindən götürülmür (təkrar və millət dəyişməsi olmasın)
const ovr = (p) => W[p.pos].reduce((a, i) => a + p.s[i], 0) / 4, touched = new Set(people.map((p) => p.idx)), rep = []
for (let n = 0; n < 60; n++) {
  const code = R(oldN[n][0])[112], pat = oldN[n].slice(0, 11).map(posOf); let L, nums
  if (nations[n]) { const q = nations[n].players.map((e) => ({ p: e.ref ? byRef.get(e.ref) : e.o, no: e.no, xi: e.xi })); const xi = order(q.filter((x) => x.xi).map((x) => x.p), pat); L = [...xi, ...q.filter((x) => !x.xi).map((x) => x.p)].map((p) => p.idx); nums = L.map((i) => q.find((x) => x.p.idx === i).no) }
  else {
    const own = people.filter((p) => p.code === code && p.nat in NAT && NAT[p.nat] === code && !['SUR', 'IDN', 'DOM', 'CUB', 'GUF', 'REU'].includes(p.nat)).sort((a, b) => ovr(b) - ovr(a)), quota = [3, 8, 7, 5], old = oldN[n].filter((i) => !touched.has(i))
    const pick = quota.map((q, g) => { const a = own.filter((p) => grp(p.pos) === g).slice(0, q).map((p) => ({ idx: p.idx, pos: p.pos, alt: p.alt })); for (const i of old.filter((i) => grp(posOf(i)) === g)) if (a.length < q) a.push({ idx: i, pos: posOf(i), alt: [], old: 1 }); return a })
    let all = pick.flat(); for (const p of own) if (all.length < 23 && !all.some((x) => x.idx === p.idx)) all.push({ idx: p.idx, pos: p.pos, alt: p.alt }); for (const i of old) if (all.length < 23 && !all.some((x) => x.idx === i)) all.push({ idx: i, pos: posOf(i), alt: [], old: 1 })
    if (all.length < 23) for (const i of [...avail]) if (all.length < 23 && !oldNat.has(i)) { avail.delete(i); for (const d of dbs) d.sec[0].data[i * 124 + 112] = code; all.push({ idx: i, pos: posOf(i), alt: [], old: 1 }) }
    const take = (g, m) => all.filter((x) => grp(x.pos) === g).slice(0, m), need = [0, 0, 0, 0]; pat.forEach((p) => need[grp(p)]++)
    let xi = need.flatMap((m, g) => take(g, m)); for (const x of all) if (xi.length < 11 && x.pos !== 'GK' && !xi.includes(x)) xi.push(x)
    L = [...order(xi, pat), ...all.filter((x) => !xi.includes(x))].map((x) => x.idx); rep.push([n, all.filter((x) => x.old).length]); nums = null
  }
  if (new Set(L).size !== 23 || L.some((x) => !x)) throw new Error('milli ' + n + ' ' + L.length)
  for (const d of dbs) for (let q = 0; q < 23; q++) { d.sec[1].data.writeUInt16LE(L[q], (n * 23 + q) * 2); if (nums) d.sec[3].data[n * 23 + q] = nums[q] - 1 }
}
console.log({ oyuncu: people.length, evvelkiYazi: same, gorunusYazilan: looked.size, bosQalan: avail.size }, 'millilərdə 2012 oyunçusu (sıra:say):', rep.filter((x) => x[1]).map((x) => x.join(':')).join(' '))
// 6. bazanı yenidən yığ
const plan = [], dz = promisify(deflate), best = async (d) => (await Promise.all([8, 9].flatMap((memLevel) => [0, 1].map((strategy) => dz(d, { level: 9, memLevel, strategy }))))).sort((a, b) => a.length - b.length)[0]
const Zs = await Promise.all(dbs.map((d) => Promise.all(d.sec.map((x) => best(x.data)))))
const packW = async (b, size) => { const f = 'data/cache/layla2-' + createHash('md5').update(b).update(String(size)).digest('hex'); if (existsSync(f)) return { buf: readFileSync(f) }; return new Promise((ok, no) => { const w = new Worker(new URL('./layla-worker.mjs', import.meta.url), { workerData: { b, size } }); w.on('message', (m) => { if (m.buf) { m.buf = Buffer.from(m.buf); writeFileSync(f, m.buf) } ok(m) }); w.on('error', no) }) }
for (const d of dbs) {
  const cap = Math.ceil(d.raw.length / 2048) * 2048, o = Buffer.alloc(cap); d.raw.copy(o, 0, 0, d.raw.readUInt32LE(0x28) + 0x20); let q = d.raw.readUInt32LE(0x28) + 0x20
  d.sec.forEach((s, i) => { const z = Zs[dbs.indexOf(d)][i]; d.sec[i].z = z; o.writeUInt32LE(q - 0x20, 0x28 + 4 * i); const h = Buffer.from(s.head); h.writeUInt32LE(z.length, 4); if (q + 32 + z.length > d.raw.length) throw new Error(`#${d.id} sığmır: ${q + 32 + z.length} > ${d.raw.length} (bölmə ${i})`); h.copy(o, q); z.copy(o, q + 32); q = Math.ceil((q + 32 + z.length) / 16) * 16 })
  console.log(`#${d.id} ${q} / ${d.raw.length}`); plan.push({ off: T * 2048 + d.f.off, buf: o.subarray(0, d.raw.length) })
}
// 7. klub adları (OVER.cpk #4–#18)
const jobs = [], cv = openCpk(src, O), teamName = (k) => clubs[clubAt(k)]?.team
for (let id = 4; id <= 18; id++) {
  const f = cv.files.find((x) => x.id === id), b = cv.get(f).subarray(0, f.full), B = 0x08bc1800, str = (o) => b.toString('utf8', o, b.indexOf(0, o))
  if (b.indexOf('MERSEYSIDE BLUE') < 0) continue // 8, 10, 14: ayrı quruluş
  const s = b.indexOf('NORTH LONDON'), e = b.indexOf('PES UNITED'), ptr = []
  for (let i = 0; i + 4 <= b.length; i += 4) { const v = b.readUInt32LE(i) - B; if (v >= s && v < e && (v === s || b[v - 1] === 0)) ptr.push([i, v]) }
  const strs = []; for (let o = s; o < e;) { const t = str(o); if (t) { strs.push([o, t]); o += Buffer.byteLength(t) } else o++ }
  strs.splice(169, 0, [-1, '']) // Espanyol: ESP İspaniya ilə ortaqdır
  if (strs.length !== 252) throw new Error(`#${id} adlar ${strs.length}`)
  const neu = strs.map(([o, t], i) => { const k = i >> 1, m = teamName(k); return [o, m && (NEW.has(k) || k < 20) ? (i & 1 ? m.abbr : m.name) : t] }), map = new Map(); let q = s; const nb = Buffer.from(b); nb.fill(0, s, e)
  for (const [o, t] of neu) { if (o < 0) continue; map.set(o, q); q += nb.write(t, q, 'utf8'); q = Math.floor(q / 8) * 8 + 8; if (q > e) throw new Error(`#${id} adlar sığmır (${t})`) }
  for (const [i, v] of ptr) if (map.has(v)) nb.writeUInt32LE(map.get(v) + B, i)
  jobs.push(packW(nb, f.size).then((r) => { if (!r.buf) throw new Error(`#${id} sıxılma ${r.need} > ${f.size}`); if (!unpack(r.buf).subarray(0, f.full).equals(nb)) throw new Error('layla ' + id)
    plan.push({ off: O * 2048 + f.off, buf: r.buf }) }))
}
await Promise.all(jobs)
// 8. loqolar: build/logos.bin.json = [{off, file}] (tools/logo-*.mjs yaradır)
if (existsSync('data/logos/plan.json')) for (const x of JSON.parse(readFileSync('data/logos/plan.json', 'utf8'))) plan.push({ off: x.off, buf: readFileSync(x.file) })
console.log('yazılacaq hissə', plan.length); if (dry) process.exit(0)
if (existsSync(out)) throw new Error(out + ' artıq var')
copyFileSync(src, out); const fd = openSync(out, 'r+'); for (const p of plan) writeSync(fd, p.buf, 0, p.buf.length, p.off); closeSync(fd)
const A = openSync(src, 'r'), Bf = openSync(out, 'r'), n = 1 << 22, x = Buffer.alloc(n), y = Buffer.alloc(n), size = statSync(src).size; let bad = 0, diff = 0
if (statSync(out).size !== size) throw new Error('ölçü')
for (let o = 0; o < size; o += n) { const k = readSync(A, x, 0, n, o); readSync(Bf, y, 0, n, o); if (!x.subarray(0, k).equals(y.subarray(0, k))) for (let i = 0; i < k; i++) if (x[i] !== y[i]) { diff++; if (!plan.some((p) => o + i >= p.off && o + i < p.off + p.buf.length)) bad++ } }
console.log({ diff, kenardaFərq: bad }); if (bad) process.exit(1)
writeFileSync('notes/index-map.json', JSON.stringify(people.map((p) => ({ club: p.club, short: p.short, idx: p.idx, same: !!p.same }))))
