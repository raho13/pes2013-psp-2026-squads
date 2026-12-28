// data/clubs nömrəsi -> oyundakı sıra (forma rəngi yaxın olan yer). Yazılmayanlar öz yerində qalır
export const MAP = { 9: 10, 10: 13, 11: 17, 12: 19, 13: 18, 15: 9, 17: 11, 18: 15, 19: 12, 20: 39, 21: 24, 22: 29, 24: 20, 29: 36, 30: 30, 36: 22, 39: 21, 43: 56, 44: 44, 52: 52, 54: 43, 56: 54, 57: 57, 66: 70, 67: 67, 70: 71, 71: 74, 74: 66, 75: 75, 86: 97, 89: 96, 96: 89, 97: 86, 101: 110, 103: 116, 108: 120, 110: 118, 115: 108, 116: 103, 117: 117, 118: 115, 120: 101 }
const v = Object.values(MAP).sort((a, b) => a - b).join(), k = Object.keys(MAP).map(Number).sort((a, b) => a - b).join(); if (v !== k) throw new Error('kitmap permutasiya deyil\n' + k + '\n' + v)
export const slotOf = (k) => MAP[k] ?? +k
export const clubAt = (s) => { const e = Object.entries(MAP).find(([, x]) => x === s); return e ? +e[0] : s }
