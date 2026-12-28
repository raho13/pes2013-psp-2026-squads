// round trip proof: decode -> encodeLogo -> decode, mean abs error, and in-place re-pack size check
import { open } from './logo-ui.mjs'
import { decodeLogo, encodeLogo, uiEntries, uiUnpack, uiReplace } from './logo-lib.mjs'
import { sheet } from './faces.mjs'
const { c, raw } = open('E'), want = process.argv.slice(2).length ? process.argv.slice(2) : ['emb_spa_leag_8080', 'emb_ml_champ_8080', 'mlpreset_4040_000', 'uni_l_0100', 'mn_ts_africa', 'mn_ts_spa_l']
const tiles = [], done = new Set()
for (const f of c.files) { const d = raw(f.id)
  for (const e of uiEntries(d)) { if (!want.includes(e.name) || done.has(e.name)) continue; done.add(e.name)
    const u = uiUnpack(d, e), a = decodeLogo(u), u2 = encodeLogo(a.rgba, a.w, a.h, u), b = decodeLogo(u2)
    let err = 0, ea = 0; for (let i = 0; i < a.rgba.length; i += 4) { for (let k = 0; k < 3; k++) err += Math.abs(a.rgba[i + k] - b.rgba[i + k]) * a.rgba[i + 3] / 255; ea += Math.abs(a.rgba[i + 3] - b.rgba[i + 3]) }
    const n = a.w * a.h; let fit; try { const d2 = uiReplace(d, e, u2); fit = 'fits: ' + d2.readUInt32LE(e.at + 4) + '/' + e.room + ' (orig ' + e.packed + ')' ; const back = decodeLogo(uiUnpack(d2, uiEntries(d2)[e.k])); if (!back.rgba.equals(b.rgba)) fit += ' REPACK MISMATCH' } catch (x) { fit = x.message }
    console.log(`E#${f.id}[${e.k}] ${e.name} ${a.w}x${a.h} fmt${a.fmt} meanRGBerr=${(err / n / 3).toFixed(2)} meanAerr=${(ea / n).toFixed(2)} ${fit}`)
    tiles.push({ w: a.w, h: a.h, px: a.rgba }, { w: b.w, h: b.h, px: b.rgba }) } }
sheet('notes/logos/roundtrip.png', tiles, 2, 160)
