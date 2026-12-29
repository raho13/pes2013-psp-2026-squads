// node emu/cat/write-map.mjs — writes data/look-map.json after checking every code against tools/appearance.mjs
import { writeFileSync } from 'node:fs'
import { hairParts, HAIR_MAX, validate } from '../../tools/appearance.mjs'
const map = {
  hair: {
    bald: [1, 8, 2, 28, 48, 68],
    shaved: [6, 7, 26, 27, 46, 47, 66, 67],
    short: [89, 85, 88, 91, 97, 109, 111, 5],
    short_fade: [129, 131, 134, 119, 121, 124, 144, 146],
    medium: [163, 235, 217, 157, 166, 661, 697, 700],
    long: [361, 370, 379, 463, 472, 481, 766, 775],
    curly_short: [865, 869, 875, 877, 886, 889, 901, 905],
    afro: [1040, 902, 906, 1041],
    dreads: [985, 986, 991, 993, 994, 1001, 1028, 1029],
    bun: [913, 914, 917, 949, 950, 953, 1043],
    mohawk: [1030, 139, 141, 149, 151, 153],
  },
  beard: { none: [0], stubble: [116, 115, 108, 107, 92, 112], moustache: [21, 22, 25, 26, 29, 30], goatee: [85, 86, 65, 66, 61, 69, 45, 41], beard: [113, 114, 105, 106, 89, 90] },
  hairColour: 62,
  hairRGB: {
    black: [[63, 63, 63], [61, 62, 62]],
    dark_brown: [[55, 58, 60], [52, 56, 59], [57, 60, 61]],
    brown: [[44, 49, 54], [48, 53, 57], [41, 47, 52]],
    light_brown: [[39, 45, 50], [35, 42, 48], [33, 40, 47]],
    blonde: [[23, 30, 39], [16, 23, 33], [12, 19, 29], [28, 35, 43]],
    red: [[24, 36, 45], [19, 30, 41], [25, 45, 55]],
    grey: [[30, 30, 30], [40, 40, 40], [20, 20, 20]],
    bleached: [[5, 10, 20], [3, 8, 17], [0, 5, 14]],
  },
  beardColour: { default: 62, grey: 8, bleached: 10, bleachedDarkSkin: 7 },
  skin: { 1: 0, 2: 1, 3: 4, 4: 2, 5: 5, 6: 3 },
  notes: [
    'Source: PPSSPP previews of a Build-face player (Harnik, Austria, original ISO) poked in RAM, 2026-12-29. Front view of every listed code was looked at; side view (Appearance editor, rotated 90 deg) for most hair codes. Lists are ordered best/most typical first.',
    'ALWAYS write with a generic look: faceType=0, faceId=0, specialHair=0, hairColour=62, hairR/G/B = one triple of hairRGB[hcol] (these are STORED values = 63 - value shown in the editor; 63,63,63 = black, 0,0,0 = white).',
    'beardColour: 62 = "same as hair" (verified: beard follows hairR/G/B exactly; all 3913 original generic players have 62). 0..61 is a fixed palette independent of the hair: 0 white, 1-5 light to dark grey, 6 charcoal, 7 black, 8 very dark brown-black, 9-10 dark brown, 11-13 brown, 14-16 light brown, 17-23 blonde, 24-29 yellow, 30 orange, 31-37 reds, 38-47 orange to khaki, 48-57 sandy/brown tones, 58 green, 59 blue, 60 pink, 61 purple. So write beardColour.default (62) normally; for hcol=grey write 8 (dark natural beard) and for hcol=bleached write 10 (dark brown), or 7 (black) when skin >= 4 (bleachedDarkSkin). If a grey beard is wanted for old players keep 62.',
    'skin: key = looks scale 1..6, value = game skin value. Verified light->dark order of the game values is 0,1,4,2,5,3. Mapping is 1:1 monotonic. Original game gives almost every European 0 (2300 of 3913 generic players) and East Asians 1; game 1 is only slightly darker/warmer than 0, so "2":0 is an acceptable alternative if Europeans should look exactly like the originals.',
    'beard types come in groups of 4 = same shape at 4 strengths (1st darkest/densest .. 4th faintest): 1-8 soul patch/line, 9-20 thin sideburn/jaw lines, 21-32 moustaches (29-32 thick), 33-52 chin beards / chin straps without moustache, 53-72 goatees (circle beards), 73-88 moustache + chin, 89-92 short boxed beard, 93-104 thin outlined beards, 105-108 and 113-116 full beards (113 densest), 109-112 full beard without moustache. stubble = the 3rd/4th strength of the full beards; beard = 1st/2nd strength. Stubble 116/108/92/112 is faint on the darkest skin (3) but still visible; 115/107 are safer there.',
    'hair: bald = Bald 1-4 (all look alike) + Crew Cut darkness 4 (faint shadow). shaved = Crew Cut darkness 2 (dark buzz: 6,26,46,66) and 3 (light buzz: 7,27,47,67). Crew Cut darkness 1 (5) is a full short cut. short = Short 1 + Short 2 shape 1. short_fade = Short 2 shapes 2,3 (clear side fade) and 5 (144,146: textured top, the most used original styles). medium = Straight 1 shape 1 and Curly 1 shape 1 (wavy, covers ears). long = Straight 1 shapes 3,4 and Curly 1 shape 3 (shoulder length). curly_short = Curly 2 (tight curls with faded sides; 901,905 higher top). afro: only 1040 is a real round afro; 902/906 are a high curly top (small afro), 1041 is a huge 70s afro - use rarely. dreads = Dreadlocks short (985,986), medium (991,993,994), long (1001) and cornrows (1028,1029; 1028 is used by 36 originals). bun = Ponytail 1 (913,914,917: knot at the back, long hair pulled back), Ponytail 2 (949,950,953: tied tail with faded sides), 1043 (top knot). mohawk = 1030 (shaved sides + crest), 139/141 (undercut strip), 149/151/153 (faux-hawk quiff).',
    'Avoided on purpose: every bandana variant (e.g. 369), Hairband 1009-1026, 1027 (bald head with a front tuft), 1035-1037 (novelty), 1033/1034 and Crew Cut front 5 (21,23) which are balding/receding, Straight 2 562-660 (dated bob), Short 1 front 3 (87,93,99,105: bowl fringe).',
    'Black hair (63,63,63) on the darkest skin stays readable (hair is pure black, skin 3 is dark brown) and is what the originals use (245 of 431 skin-3 players).',
    'Sanity: Alaba (real face: faceType=2, faceId=hair=1762, specialHair=1) was switched in RAM to faceType=0, faceId=0, specialHair=0 with hair 129/1040/865/914, several skins and beards: normal generic head each time, no crash, and back to the original.',
  ].join(' | '),
}
const bad = []
for (const [k, l] of Object.entries(map.hair)) for (const c of l) { const p = hairParts(c); if (!p || c < 1 || c > HAIR_MAX || p.bandana) bad.push(`hair ${k} ${c}`); const e = validate({ hair: c, specialHair: 0, faceType: 0, faceId: 0 }); if (e.length) bad.push(e.join()) }
for (const [k, l] of Object.entries(map.beard)) for (const c of l) if (!(c >= 0 && c <= 116)) bad.push(`beard ${k} ${c}`)
for (const [k, l] of Object.entries(map.hairRGB)) for (const t of l) if (t.length !== 3 || t.some((v) => !(v >= 0 && v <= 63))) bad.push(`rgb ${k}`)
for (const v of Object.values(map.skin)) if (!(v >= 0 && v <= 5)) bad.push('skin')
if (new Set(Object.values(map.skin)).size !== 6) bad.push('skin not 1:1')
if (bad.length) throw new Error(bad.join('; '))
writeFileSync(new URL('../../data/look-map.json', import.meta.url), JSON.stringify(map, null, 1) + '\n'); console.log('ok', Object.entries(map.hair).map(([k, l]) => k + ':' + l.length).join(' '))
