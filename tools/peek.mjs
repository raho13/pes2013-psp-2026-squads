import { openCpk } from './cpk.mjs'
const c = openCpk('original/pes2013.iso', 129328), g = (i) => c.get(c.files.find((f) => f.id === i))
const t = g(520)
console.log('after last name'); for (const n of [2106, 2107, 2108, 2109, 2110, 3000, 5000]) { const o = 0x28 + n * 56; console.log(n, t.toString('hex', o, o + 56)) }
const b = g(9543); console.log('#9543'); for (const o of [32, 64, 80, 96, 112, 128, 25424, 25440, 25456, 25472, 25488, 25504]) console.log(o, b.toString('hex', o, o + 16))
