import { readFileSync } from 'node:fs'
export const P = readFileSync('work/46_0.bin'), P7 = readFileSync('work/47_0.bin')
export const C = readFileSync('work/46_2.bin'), C7=readFileSync('work/47_2.bin'), N = readFileSync('work/46_1.bin')
export const rec = (i, b = P) => b.subarray(i * 124, i * 124 + 124)
export const lat = (i, b = P) => { const r = rec(i, b).subarray(32, 48); const z = r.indexOf(0); return r.toString('latin1', 0, z < 0 ? 16 : z) }
export const squad = (k, b = C, w = 32) => Array.from({ length: w }, (_, j) => b.readUInt16LE((k * w + j) * 2))
export const nP = P.length / 124
