import { openCpk } from '../../tools/cpk.mjs'
import { inflateSync } from 'node:zlib'
import { decodeRecord, hairParts } from '../../tools/appearance.mjs'
const c = openCpk('original/pes2013.iso', 129328)
const load = (id) => { const raw = Buffer.from(c.raw(c.files.find((x) => x.id === id))), o = 0x20 + raw.readUInt32LE(0x28); return inflateSync(raw.subarray(o + 32, o + 32 + raw.readUInt32LE(o + 4))) }
const P = load(47), R = []; for (let i = 1; i < P.length / 124; i++) { const r = decodeRecord(P.subarray(i * 124, i * 124 + 124)); if (r.faceType === 0 && !r.specialHair) R.push(r) }
const top = (f, n = 40) => { const m = {}; for (const r of R) { const k = f(r); m[k] = (m[k] || 0) + 1 } return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => k + ':' + v).join('  ') }
console.log('generic', R.length)
console.log('beardColour', top((r) => r.beardColour)); console.log('hairColour', top((r) => r.hairColour)); console.log('beardType', top((r) => r.beardType, 120))
console.log('skin', top((r) => r.skin)); console.log('hairType', top((r) => hairParts(r.hair)?.type))
console.log('hair codes', top((r) => r.hair, 150))
for (const s of [0, 1, 2, 3, 4, 5]) console.log('skin', s, 'rgb(stored) when 62:', top((r) => r.skin === s && r.hairColour === 62 ? [r.hairR, r.hairG, r.hairB].join(',') : '-', 14))
console.log('beardColour!=62 examples', R.filter((r) => r.beardColour !== 62).slice(0, 12).map((r) => `bc${r.beardColour} bt${r.beardType} hc${r.hairColour} rgb${r.hairR},${r.hairG},${r.hairB}`).join(' | '))
{ const m = {}; for (const r of R) if (r.hairColour === 62) { const k = [r.hairR, r.hairG, r.hairB].join(','); m[k] = (m[k] || 0) + 1 }
  const e = Object.entries(m).filter(([, v]) => v >= 3).sort((a, b) => { const s = (x) => x[0].split(',').reduce((p, q) => p + +q, 0); return s(b) - s(a) })
  console.log('ALL rgb (>=3 uses), dark->bright:', e.map(([k, v]) => k + ':' + v).join('  ')) 
  console.log('rare bright:', Object.entries(m).filter(([k, v]) => v < 3 && k.split(',').reduce((p, q) => p + +q, 0) < 90).map(([k, v]) => k + ':' + v).join('  ')) }
