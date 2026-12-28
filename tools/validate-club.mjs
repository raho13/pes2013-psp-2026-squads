// node tools/validate-club.mjs NN
import { readFileSync, existsSync } from 'node:fs'
import { STATS, POS, NAT, nameOk } from './schema.mjs'
export function check(k) {
  const f = `data/clubs/${k}.json`, e = []; if (!existsSync(f)) return ['fayl yoxdur ' + f]
  let j; try { j = JSON.parse(readFileSync(f, 'utf8')) } catch (x) { return ['JSON: ' + x.message] }
  const ps = j.players || []; if (ps.length < 22 || ps.length > 28) e.push(`players ${ps.length}, must be 22-28`)
  const nos = new Set(), nm = new Set()
  ps.forEach((p, i) => {
    const w = `#${i} ${p.short}: `, bad = (c, m) => c && e.push(w + m)
    bad(!nameOk(p.short || ''), 'short must be 1-15 chars A-Z space . \' -'); bad(nm.has(p.short), 'duplicate short'); nm.add(p.short)
    bad(!p.name, 'name missing'); bad(!(p.nat in NAT), 'unknown nat ' + p.nat); bad(!(p.pos in POS), 'bad pos ' + p.pos)
    bad(!Array.isArray(p.alt) || p.alt.some((x) => !(x in POS)), 'bad alt'); bad(!['R', 'L'].includes(p.foot), 'foot R/L')
    bad(!(p.h >= 158 && p.h <= 208), 'h'); bad(!(p.w >= 52 && p.w <= 105), 'w'); bad(!/^(\d{4})-\d\d-\d\d$/.test(p.dob || ''), 'dob YYYY-MM-DD')
    const bmi = p.w / (p.h / 100) ** 2; bad(bmi < 18.5 || bmi > 28, 'BMI ' + bmi.toFixed(1)); bad(!['source', 'search', 'est'].includes(p.wsrc), 'wsrc')
    bad(!(Number.isInteger(p.no) && p.no >= 1 && p.no <= 99), 'no 1-99'); bad(nos.has(p.no), 'duplicate no ' + p.no); nos.add(p.no)
    bad(!Array.isArray(p.s) || p.s.length !== 26, `s must have 26 values, has ${p.s?.length}`)
    ;(p.s || []).forEach((v, n) => bad(!(Number.isInteger(v) && v >= 28 && v <= 98), `${STATS[n]}=${v}`))
    if (p.pos === 'GK') bad(p.s?.[25] < 65, 'GK goalkeeping < 65'); else bad(p.s?.[25] !== 50, 'outfield goalkeeping must be 50')
  })
  const gk = ps.filter((p) => p.pos === 'GK').length; if (gk < 2 || gk > 4) e.push('GK count ' + gk)
  const xi = j.xi || []; if (xi.length !== 11 || new Set(xi).size !== 11 || xi.some((s) => !nm.has(s))) e.push('xi: 11 unique "short" names')
  if (ps.find((p) => p.short === xi[0])?.pos !== 'GK' || xi.slice(1).some((s) => ps.find((p) => p.short === s)?.pos === 'GK')) e.push('xi[0] must be the only GK')
  if (!j.team?.name || Buffer.byteLength(j.team.name) > 23) e.push('team.name'); if (!/^[A-Z]{2,3}$/.test(j.team?.abbr || '')) e.push('team.abbr')
  return e
}
if (process.argv[1].endsWith('validate-club.mjs')) { const e = check(process.argv[2]); console.log(e.length ? 'FAIL\n' + e.join('\n') : 'OK'); process.exit(e.length ? 1 : 0) }
