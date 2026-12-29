// node tools/kit-paint.mjs : data/kits/<id>.json -> work/tex/paint/<id>_<home|away>_{512,128,64}.png (+ preview.png)
// Oyunun forma açılışı (512x256): ön gövdə x43..155 (mərkəz 97), yanlar 0..43 və 155..195, arxa 195..303 (mərkəz 247), y0..142;
// şort y143..255 x0..303; qollar x320..511 y0..190; corab x320..511 y192..255. Kölgə: orijinal yaşıl qapıçı formasından.
import fs from 'node:fs'
import { dec, enc } from '../work/tex/sheet.mjs'
const T = dec(fs.readFileSync('work/tex/tpl/green.png')), W = 512, H = 256, lum = new Float32Array(W * H)
{ const v = []; for (let i = 0; i < W * H; i++) { const r = T.px[i * 4], g = T.px[i * 4 + 1], b = T.px[i * 4 + 2]; lum[i] = r > g - 8 ? -1 : g; if (lum[i] > 0) v.push(g) } v.sort((a, b) => a - b); const m = v[v.length >> 1]; for (let i = 0; i < W * H; i++) lum[i] = lum[i] < 0 ? 1 : Math.min(1.3, Math.max(.6, 1 + (lum[i] / m - 1) * .85)) }
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
function shirt(k, x, y) {
  const back = x >= 195, cx = back ? 247 : 97, dx = x - cx, c1 = k.c1, c2 = k.c2, n = k.stripes || 0
  if (!back && Math.hypot(dx / 17, y / 9) < 1 || back && Math.hypot(dx / 15, y / 5) < 1) return k.collar
  switch (k.pattern) {
    case 'vstripes': { const w = 112 / (2 * (n || 4) + 1); return Math.abs(Math.round(dx / w)) % 2 ? c2 : c1 }
    case 'pinstripes': { const w = Math.max(6, Math.round(112 / ((n || 10) + 1))); return ((Math.round(dx) % w) + w) % w === 0 ? c2 : c1 }
    case 'hoops': return n <= 1 ? (y > 48 && y < 72 ? c2 : c1) : (Math.floor(y / (142 / (2 * n))) % 2 ? c2 : c1)
    case 'halves': return (back ? -dx : dx) > 0 ? c2 : c1
    case 'quarters': return ((back ? -dx : dx) > 0) !== (y > 71) ? c2 : c1
    case 'sash': return !back && x > 43 && x < 155 && Math.abs((x - 43) / 112 - y / 142) < .14 ? c2 : c1
    case 'centre_stripe': return Math.abs(dx) < 15 ? c2 : c1
    default: return c1
  }
}
function colour(k, x, y) {
  if (x >= 320) return y < 191 ? k.sleeves : (y < 199 ? k.socksTrim : k.socks)
  if (x >= 304) return y < 143 ? k.sleeves : k.shorts
  if (y >= 143) return Math.abs(x - 27) < 2 || Math.abs(x - 163) < 2 ? k.shortsTrim : k.shorts
  if ((x < 43 || (x > 155 && x < 195)) && y < 56) return k.sleeves
  return shirt(k, x, y)
}
function paint(k) { const px = Buffer.alloc(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = hex(colour(k, x, y)), i = y * W + x, l = lum[i]; for (let j = 0; j < 3; j++) px[i * 4 + j] = Math.min(255, Math.round((c[j] * .96 + 6) * l)); px[i * 4 + 3] = 255 } return px }
function down(px, f) { const w = W / f, h = H / f, o = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let j = 0; j < 4; j++) { let s = 0; for (let a = 0; a < f; a++) for (let b = 0; b < f; b++) s += px[((y * f + a) * W + x * f + b) * 4 + j]; o[(y * w + x) * 4 + j] = Math.round(s / f / f) } return o }
fs.mkdirSync('work/tex/paint', { recursive: true })
const ids = fs.readdirSync('data/kits').filter((f) => /^\d+\.json$/.test(f)).map((f) => +f.split('.')[0]).sort((a, b) => a - b), tiles = []
for (const id of ids) { const j = JSON.parse(fs.readFileSync(`data/kits/${id}.json`, 'utf8')); for (const s of ['home', 'away']) { const p = paint(j[s]); fs.writeFileSync(`work/tex/paint/${id}_${s}_512.png`, enc(W, H, p)); fs.writeFileSync(`work/tex/paint/${id}_${s}_128.png`, enc(128, 64, down(p, 4))); fs.writeFileSync(`work/tex/paint/${id}_${s}_64.png`, enc(64, 32, down(p, 8))); tiles.push(down(p, 2)) } }
const cols = 6, rows = Math.ceil(tiles.length / cols), PW = cols * 260, PH = rows * 132, P = Buffer.alloc(PW * PH * 4, 255)
tiles.forEach((t, i) => { const ox = (i % cols) * 260, oy = Math.floor(i / cols) * 132; for (let y = 0; y < 128; y++) t.copy(P, ((oy + y) * PW + ox) * 4, y * 256 * 4, (y + 1) * 256 * 4) })
fs.writeFileSync('work/tex/paint/preview.png', enc(PW, PH, P)); console.log(ids.length, 'klub')
