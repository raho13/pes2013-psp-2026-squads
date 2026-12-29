// node cat/gen.mjs <kind> [args] -> writes cat/<kind>.json specs
import { writeFileSync } from 'node:fs'
import { hairCode, HAIR_TYPES, hairParts } from '../../tools/appearance.mjs'
const crop = [58, 44, 74, 96]
const short = hairCode({ type: 'Short 1', shape: 1, front: 1 })
const base = { faceType: 0, faceId: 0, specialHair: 0, hair: short, beardType: 0, hairColour: 62, hairR: 50, hairG: 55, hairB: 58, beardColour: 62, skin: 0, cap: 0, sunglasses: 0 }
const w = (n, o) => writeFileSync(new URL(n + '.json', import.meta.url), JSON.stringify({ crop, scale: 2, cols: 8, base, ...o }))
const k = process.argv[2]
if (k === 'beard') for (let s = 0; s < 3; s++) w('beard' + s, { variants: Array.from({ length: s < 2 ? 40 : 37 }, (_, i) => ({ label: String(s * 40 + i), f: { beardType: s * 40 + i } })) })
if (k === 'range') { const [a, b, st = 1] = process.argv.slice(4).map(Number); const v = []; for (let c = a; c <= b; c += st) v.push({ label: String(c), f: { hair: c } }); w(process.argv[3], { variants: v }) }
if (k === 'list') w(process.argv[3], JSON.parse(process.argv[4]))
if (k === 'hairall') {
  const v = [], add = (o) => { const c = hairCode(o); v.push({ label: String(c), f: { hair: c } }) }
  for (let s = 1; s <= 4; s++) add({ type: 'Bald', shape: s })
  for (let s = 1; s <= 4; s++) for (let d = 1; d <= 4; d++) add({ type: 'Crew Cut', shape: s, darkness: d })
  for (let f = 2; f <= 5; f++) for (const d of [1, 3]) add({ type: 'Crew Cut', shape: 1, front: f, darkness: d })
  for (let s = 1; s <= 4; s++) for (let f = 1; f <= 6; f++) add({ type: 'Short 1', shape: s, front: f })
  for (let s = 1; s <= 6; s++) for (let f = 1; f <= (s <= 3 ? 10 : 5); f++) add({ type: 'Short 2', shape: s, front: f })
  for (let s = 1; s <= 4; s++) for (let f = 1; f <= 16; f++) add({ type: 'Straight 1', shape: s, front: f, volume: 2 })
  for (const f of [1, 8, 16]) for (const vo of [1, 3]) add({ type: 'Straight 1', shape: 1, front: f, volume: vo })
  for (let s = 1; s <= 3; s++) for (let f = 1; f <= 7; f++) add({ type: 'Straight 2', shape: s, front: f, volume: 2 })
  for (let s = 1; s <= 4; s++) for (let f = 1; f <= 7; f++) add({ type: 'Curly 1', shape: s, front: f, volume: 2 })
  for (const vo of [1, 3]) add({ type: 'Curly 1', shape: 1, front: 1, volume: vo })
  for (let s = 1; s <= 4; s++) for (let f = 1; f <= 6; f++) for (let vo = 1; vo <= 2; vo++) add({ type: 'Curly 2', shape: s, front: f, volume: vo })
  for (const t of ['Ponytail 1', 'Ponytail 2']) for (let s = 1; s <= 3; s++) for (let f = 1; f <= 4; f++) add({ type: t, shape: s, front: f, volume: 2 })
  for (let s = 1; s <= 3; s++) for (let f = 1; f <= 4; f++) for (let vo = 1; vo <= 2; vo++) add({ type: 'Dreadlocks', shape: s, front: f, volume: vo })
  for (let s = 1; s <= 3; s++) add({ type: 'Hairband', shape: s })
  for (let s = 1; s <= 18; s++) add({ type: 'Special Hairstyles 1', shape: s })
  let n = 0; for (let i = 0; i < v.length; i += 35) w('hair' + n++, { crop: [47, 39, 94, 100], cols: 7, variants: v.slice(i, i + 35) })
  console.log(v.length, 'variants', n, 'sheets')
}
