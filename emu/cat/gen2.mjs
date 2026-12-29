import { writeFileSync } from 'node:fs'
const ed = { block: true, away: 'right', back: 'left', awayWait: 1.2, wait: 1.6, crop: [50, 104, 90, 96], scale: 2, cols: 6 }
const w = (n, o) => writeFileSync(new URL(n + '.json', import.meta.url), JSON.stringify({ ...ed, ...o }))
const base = { hair: 89, beardType: 113, hairColour: 62, hairR: 63, hairG: 63, hairB: 63, beardColour: 62, skin: 0 }
w('skin', { base, variants: [0, 1, 4, 2, 5, 3].flatMap((s) => [{ label: 'S' + s, f: { skin: s } }]).concat([0, 1, 4, 2, 5, 3].map((s) => ({ label: 'S' + s + ' 52,56,59', f: { skin: s, hairR: 52, hairG: 56, hairB: 59, hair: 6 } }))) })
const C = { black: [[63, 63, 63], [61, 62, 62], [59, 61, 63]], dark_brown: [[57, 60, 61], [55, 58, 60], [52, 56, 59]], brown: [[48, 53, 57], [44, 49, 54], [41, 47, 52]], light_brown: [[39, 45, 50], [35, 42, 48], [33, 40, 47]], blonde: [[28, 35, 43], [23, 30, 39], [16, 23, 33], [12, 19, 29]], bleached: [[9, 15, 25], [5, 10, 20], [3, 8, 17], [0, 5, 14], [0, 0, 0]], red: [[24, 36, 45], [19, 30, 41], [15, 27, 39], [20, 40, 52], [10, 35, 50], [25, 45, 55]], grey: [[54, 54, 54], [48, 48, 48], [40, 40, 40], [30, 30, 30], [20, 20, 20], [35, 36, 38]] }
const v = []; for (const k in C) for (const c of C[k]) v.push({ label: k.slice(0, 2) + ' ' + c.join(','), f: { hairR: c[0], hairG: c[1], hairB: c[2] } })
w('col0', { base, variants: v.slice(0, 18) }); w('col1', { base, variants: v.slice(18) })
w('col3', { base: { ...base, skin: 3 }, variants: v.filter((_, i) => [0, 1, 2, 5, 7, 11, 14, 19, 21, 28, 31].includes(i)) })
const bb = { ...base, hairR: 12, hairG: 19, hairB: 29 }
w('bc', { base: bb, cols: 8, crop: [56, 120, 66, 70], variants: Array.from({ length: 63 }, (_, i) => ({ label: 'BC' + i, f: { beardColour: i } })) })
w('hc', { base: { ...base, beardColour: 62 }, cols: 8, crop: [56, 104, 66, 86], variants: Array.from({ length: 62 }, (_, i) => ({ label: 'HC' + i, f: { hairColour: i } })) })
