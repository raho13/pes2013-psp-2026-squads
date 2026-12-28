// fit test: write each texture back with uiReplaceLogo (palette shrinks until it fits) and report the colours used
import { open } from './logo-ui.mjs'
import { decodeLogo, uiEntries, uiUnpack, uiReplaceLogo } from './logo-lib.mjs'
const { c, raw } = open('E'), want = process.argv.slice(2), done = new Set()
for (const f of c.files) { const d = raw(f.id); for (const e of uiEntries(d)) { if (!want.includes(e.name) || done.has(e.name)) continue; done.add(e.name)
  const a = decodeLogo(uiUnpack(d, e)), r = uiReplaceLogo(d, e, a.rgba, a.w, a.h), b = decodeLogo(uiUnpack(r.data, uiEntries(r.data)[e.k]))
  let err = 0; for (let i = 0; i < a.rgba.length; i += 4) { for (let k = 0; k < 3; k++) err += Math.abs(a.rgba[i + k] - b.rgba[i + k]) * a.rgba[i + 3] / 255; err += Math.abs(a.rgba[i + 3] - b.rgba[i + 3]) }
  console.log(e.name, 'colours', r.colors, 'packed', r.packed, '/', r.room, 'mean abs err', (err / a.rgba.length).toFixed(2) + " (alpha-weighted RGB + A, per channel)") } }
