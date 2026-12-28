import { readFileSync, existsSync } from 'node:fs'
import { STATS, POS, NAT, nameOk } from './schema.mjs'
export function check(n) {
  const f = `data/nations/${n}.json`, e = []; if (!existsSync(f)) return ['no file']; let j; try { j = JSON.parse(readFileSync(f, 'utf8')) } catch (x) { return [x.message] }
  const ps = j.players || [], code = Object.keys(NAT)[n]; if (ps.length !== 23) e.push('need exactly 23, have ' + ps.length)
  const nos = new Set(), who = new Set(); let gk = 0, xi = 0, xg = 0
  for (const p of ps) {
    let q = p; const w = (p.ref || p.short) + ': '
    if (p.ref) { const [k, ...s] = p.ref.split(':'), c = existsSync(`data/clubs/${k}.json`) && JSON.parse(readFileSync(`data/clubs/${k}.json`, 'utf8')); q = c && c.players.find((x) => x.short === s.join(':')); if (!q) { e.push(w + 'ref not found'); continue } }
    else {
      const bad = (c, m) => c && e.push(w + m); bad(!nameOk(p.short || ''), 'short'); bad(!p.name, 'name'); bad(p.nat !== code, 'nat must be ' + code); bad(!(p.pos in POS), 'pos'); bad(!Array.isArray(p.alt) || p.alt.some((x) => !(x in POS)), 'alt'); bad(!['R', 'L'].includes(p.foot), 'foot')
      bad(!(p.h >= 158 && p.h <= 208), 'h'); const b = p.w / (p.h / 100) ** 2; bad(!(b >= 18.5 && b <= 28), 'BMI ' + b); bad(!/^\d{4}-\d\d-\d\d$/.test(p.dob || ''), 'dob'); bad(!['source', 'search', 'est'].includes(p.wsrc), 'wsrc')
      bad(p.s?.length !== 26, 's length ' + p.s?.length); (p.s || []).forEach((v, i) => bad(!(Number.isInteger(v) && v >= 28 && v <= 98), STATS[i] + v)); bad(p.pos === 'GK' ? p.s?.[25] < 60 : p.s?.[25] !== 50, 'goalkeeping')
    }
    const id = q.name; if (who.has(id)) e.push(w + 'duplicate'); who.add(id); if (!(Number.isInteger(p.no) && p.no > 0 && p.no < 100) || nos.has(p.no)) e.push(w + 'no'); nos.add(p.no)
    if (q.pos === 'GK') gk++; if (p.xi) { xi++; if (q.pos === 'GK') xg++ }
  }
  if (gk !== 3) e.push('need 3 GK, have ' + gk); if (xi !== 11 || xg !== 1) e.push(`xi=${xi} gk in xi=${xg}`); return e
}
if (process.argv[1].endsWith('validate-nation.mjs')) { const e = check(+process.argv[2]); console.log(e.length ? 'FAIL\n' + e.join('\n') : 'OK'); process.exit(e.length ? 1 : 0) }
