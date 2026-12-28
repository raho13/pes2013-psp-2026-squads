// Bit pəncərələri: boyla korrelyasiya (çəki), qapıçı/mövqe ayrımı, forma nömrəsi
import { P, rec, lat, squad, nP } from './lib.mjs'
const bit = (r, o, w) => { let v = 0; for (let i = 0; i < w; i++) v |= ((r[(o + i) >> 3] >> ((o + i) & 7)) & 1) << i; return v }
const club = [...new Set(Array.from({ length: 126 }, (_, k) => squad(k).filter(Boolean)).flat())]
const R = club.map((i) => rec(i)), H = R.map((r) => (r[88] & 63) + 148)
const corr = (a, b) => { const n = a.length, ma = a.reduce((x, y) => x + y) / n, mb = b.reduce((x, y) => x + y) / n; let s = 0, sa = 0, sb = 0; for (let i = 0; i < n; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2 } return s / Math.sqrt(sa * sb) }
const res = []
for (const w of [5, 6, 7]) for (let o = 48 * 8; o + w <= 124 * 8; o++) { const v = R.map((r) => bit(r, o, w)); res.push([corr(v, H), o, w, Math.min(...v), Math.max(...v)]) }
console.log('HEIGHT CORR'); for (const [c, o, w, a, b] of res.filter((x) => x[0] > .3).sort((x, y) => y[0] - x[0]).slice(0, 25)) console.log(c.toFixed(3), `byte ${o >> 3} bit ${o & 7} w${w}`, a, b)
const names = { 'V. VALDES':1, 'X A V I': 6, 'MESSI': 10, 'A. INIESTA': 8, 'PIQUE': 3, 'PUYOL': 5, 'CASILLAS': 1, 'SERGIO RAMOS': 4, 'RONALDO': 7, 'BENZEMA': 9, 'O Z I L': 10, 'LAMPARD': 8, 'TERRY': 26, 'ROONEY': 10, 'BUFFON': 1, 'PIRLO': 21, 'TOTTI': 10, 'GERRARD': 8, 'IBRAHIMOVIC': 18 }
const K = Object.entries(names).map(([n, v]) => [club.find((i) => lat(i) === n), v, n]).filter((x) => x[0] !== undefined)
console.log(K.map((x) => x[2]).join())
const hit = []
for (const w of [5, 6, 7]) for (let o = 48 * 8; o + w <= 124 * 8; o++) for (const d of [0, 1]) hit.push([K.filter(([i, v]) => bit(rec(i), o, w) + d === v).length, o, w, d])
console.log('NUMBER'); for (const [c, o, w, d] of hit.sort((a, b) => b[0] - a[0]).slice(0, 8)) console.log(c, '/', K.length, `byte ${o >> 3} bit ${o & 7} w${w} +${d}`)
const gk = R.map((r) => (r[79] & 127) > 60)
const g = []
for (const w of [3, 4]) for (let o = 48 * 8; o + w <= 124 * 8; o++) { const t = {}, u = {}; R.forEach((r, i) => { const v = bit(r, o, w), m = gk[i] ? t : u; m[v] = (m[v] || 0) + 1 }); const G = gk.filter(Boolean).length; for (const v in t) g.push([t[v] / G - (u[v] || 0) / (R.length - G), o, w, v, JSON.stringify(u)]) }
console.log('GK'); for (const [c, o, w, v, u] of g.sort((a, b) => b[0] - a[0]).slice(0, 14)) console.log(c.toFixed(3), `byte ${o >> 3} bit ${o & 7} w${w} =${v}`, u)
