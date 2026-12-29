// PES 2013 PSP (ULES01575) oyunçu görünüşü: 124 baytlıq yazının görünüş sahələrinin oxunması/yazılması.
// Player appearance fields of the 124-byte player record (0TEXT.cpk #46/#47, section 0).
//
// Mənbə / how this was found (2026-12-29): the game's own Edit > Edit Player > Appearance editor was driven in PPSSPP
// and the editor's working copy of the record was read from RAM after every single key press. So bit position, width
// and the full value range of each row are exactly what the editor itself writes ("E" = verified in the editor).
// "P" = verified by poking the record in RAM and looking at the Edit-mode player preview, "?" = unknown (kept as
// unk* fields so that round trips are exact; none of them is written by any Appearance or Basic Settings row).
//
// Appearance is NOT only bytes 90..111. It lives in three places of the record:
//   88..89   height / weight (+ bit 89.7 = shirt untucked)
//   90..111  "block A": hair, beard, colours, face id + flags, physique, accessories
//   115..123 "block B": skin colour and every "Build" face parameter (brows, eyes, nose, cheeks, mouth, jaw)
// decode()/encode() work on block A (22 bytes, as build.mjs copies it), decodeFace()/encodeFace() on block B (9 bytes),
// decodeRecord()/applyRecord() on a whole 124-byte record.
//
// Field table: [name, byte, firstBit, width, max, confidence, meaning]. Bits are numbered LSB first and a field may
// run into the next byte (little endian), e.g. faceId = 11 bits starting at byte 100 bit 4.
// "max" is the largest value the editor can produce (min is always 0); null = not an editor row.
// Sliders shown as -7..+7 in the editor are stored as shown+7 (0..14); sliders shown as -3..+3 are stored as 3-shown (0..6).
export const FIELDS = [
  // ---- bytes 88..89 (outside both blocks, listed for completeness)
  ['height', 88, 0, 6, 57, 'E', 'cm - 148 (editor 148..205)'],
  ['unk88_6', 88, 6, 2, null, '?', 'always 0'],
  ['weight', 89, 0, 7, 127, 'E', 'kg'],
  ['shirtUntucked', 89, 7, 1, 1, 'E', 'Accessories > Shirt: 0 OFF (tucked) 1 ON'],
  // ---- block A: bytes 90..111
  ['unk90', 90, 0, 4, null, '?', 'not an appearance-editor row. Generic players: 1..8 (8 in 86%). Preserve'],
  ['headLength', 90, 4, 4, 14, 'E', 'Head Length, shown -7..+7 = value-7'],
  ['headWidth', 91, 0, 4, 14, 'E', 'Head Width, shown value-7'],
  ['neckSize', 91, 4, 4, 14, 'E', 'Physique > Neck Size, shown value-7'],
  ['hair', 92, 0, 11, 1044, 'E', 'hairstyle code 0..1044 (see HAIR_TYPES / hairParts). If specialHair=1 this is NOT a hairstyle: it is the pre-made hair model id N (file #4027+N), 1..1783'],
  ['unk93_3', 93, 3, 1, null, '?', 'always 0'],
  ['eyeColour2', 93, 4, 4, 11, 'E', 'Eyes > Colour 2 (iris), 12 values; editor label of value 5 is "Brown 2"'],
  ['hairColour', 94, 0, 6, 62, 'E', 'Hair > Colour: 0..61 = Pattern 1..62, 62 = RGB (use hairR/G/B)'],
  ['eyeColour1', 94, 6, 2, 2, 'E', 'Eyes > Colour 1, shown value+1 (1..3)'],
  ['beardType', 95, 0, 7, 116, 'E', 'Beard > Type, shown as value (0..116)'],
  ['cap', 95, 7, 1, 1, 'E', 'Hairstyle > Cap > Type (goalkeepers only): 0 OFF 1 ON'],
  ['beardColour', 96, 0, 6, 62, 'E', 'Beard > Colour, shown value+1 (1..63); 62 is what nearly every original player has'],
  ['sleeves', 96, 6, 2, 2, 'E', 'Accessories > Sleeves: 0 Auto, 1, 2'],
  ['sunglasses', 97, 0, 2, 2, 'E', 'Sunglasses > Type: 0 OFF, 1, 2'],
  ['unk97_2', 97, 2, 2, null, '?', 'always 0 in generic players'],
  ['boots', 97, 4, 4, 8, 'E', 'Boots > Type, shown value+1 (1..9)'],
  ['unk98', 98, 0, 4, null, '?', '0 in 3904 of 3913 generic players; no editor row writes it'],
  ['wristband', 98, 4, 2, 3, 'E', 'Wristband > Type: 0 OFF, 1..3'],
  ['wristbandColour', 98, 6, 3, 7, 'E', 'Wristband > Colour 0..7'],
  ['unk99_1', 99, 1, 5, null, '?', '0 in almost all records'],
  ['specialHair', 99, 6, 1, null, 'P', '1 = field "hair" is a pre-made hair model id (file #4027+N) instead of a hairstyle code. Never set by the editor; set in all 1027 "real face" originals (always together with faceType=2 and hair == faceId). Poke-tested: independent of faceType/faceId'],
  ['undershorts', 99, 7, 1, 1, 'E', 'Undershorts > Type: 0 OFF 1 ON'],
  ['undershortsColour', 100, 0, 3, 7, 'E', 'Undershorts > Colour: 0..6, 7 = "Same as Shorts" (default)'],
  ['socks', 100, 3, 1, 1, 'E', 'Accessories > Socks: shown value+1 (1 = default "2")'],
  ['faceId', 100, 4, 11, 1999, 'E', 'pre-made face model N (file #1560+N). 0 when faceType=0. Only 1..1783 are real faces; every id belongs to exactly one skin colour (see data/face-presets.json)'],
  ['unk101_7', 101, 7, 1, null, '?', 'always 0'],
  ['faceType', 102, 0, 2, 2, 'E', 'Head > Face: 0 = Build (parameters of block B), 2 = Preset (face model faceId). 1 never seen'],
  ['hairR', 102, 2, 6, 63, 'E', 'hair colour red, stored as 63-shown (0 = brightest). Used when hairColour=62'],
  ['hairG', 103, 0, 6, 63, 'E', 'green, 63-shown'],
  ['unk103_6', 103, 6, 2, null, '?', '0 in 99% of records'],
  ['hairB', 104, 0, 6, 63, 'E', 'blue, 63-shown'],
  ['tape', 104, 6, 1, 1, 'E', 'Accessories > Tape: 0 OFF 1 ON'],
  ['gloves', 104, 7, 1, 1, 'E', 'Accessories > Gloves: 0 OFF 1 ON'],
  ['neckLength', 105, 0, 4, 14, 'E', 'Physique sliders, all shown value-7'],
  ['chest', 105, 4, 4, 14, 'E', 'Chest measurement'],
  ['armSize', 106, 0, 4, 14, 'E', ''],
  ['waist', 106, 4, 4, 14, 'E', 'Waist Size'],
  ['thigh', 107, 0, 4, 14, 'E', ''],
  ['calf', 107, 4, 4, 14, 'E', ''],
  ['legLength', 108, 0, 4, 14, 'E', ''],
  ['shoulderHeight', 108, 4, 4, 14, 'E', ''],
  ['shoulderWidth', 109, 0, 4, 14, 'E', ''],
  ['bandanaColour', 109, 4, 3, 7, 'E', 'Hairstyle > Bandana > Colour, shown value+1. Originals hold 0 or 1 even without a bandana'],
  ['unk109_7', 109, 7, 1, null, '?', 'set in 16 original records'],
  ['sunglassesColour', 110, 0, 3, 7, 'E', 'Sunglasses > Colour 0..7 (only meaningful when sunglasses != 0)'],
  ['capColour', 110, 3, 3, 7, 'E', 'Hairstyle > Cap > Colour, shown value+1'],
  ['unk110_6', 110, 6, 2, null, '?', '0 in the files (in RAM squad lists bytes 110..111 are reused for the shirt number)'],
  ['unk111', 111, 0, 8, null, '?', 'always 0'],
  // ---- block B: bytes 115..123
  ['skin', 115, 0, 3, 5, 'E', 'Skin Colour, shown value+1 (1..6). NOT ordered: light to dark is 0, 1, 4, 2, 5, 3 (see SKIN). Should equal the skin of faceId when faceType=2'],
  ['eyesType', 115, 3, 5, 31, 'E', 'shown value+1 (1..32)'],
  ['browsType', 116, 0, 5, 31, 'E', 'shown value+1 (1..32)'],
  ['eyesPosition', 116, 5, 3, 6, 'E', 'shown 3-value'],
  ['eyesAngle', 117, 0, 3, 6, 'E', 'shown 3-value'],
  ['eyesHeight', 117, 3, 3, 6, 'E', 'Size : Height, shown 3-value'],
  ['eyesWidth', 117, 6, 3, 6, 'E', 'Size : Width, shown 3-value'],
  ['browsHeight', 118, 1, 3, 6, 'E', 'shown 3-value'],
  ['browsSpacing', 118, 4, 3, 6, 'E', 'Eyebrow Spacing, shown 3-value'],
  ['browsAngle', 118, 7, 3, 6, 'E', 'shown 3-value'],
  ['cheeksType', 119, 2, 3, 7, 'E', 'shown value+1 (1..8)'],
  ['cheeksShape', 119, 5, 3, 6, 'E', 'shown 3-value'],
  ['mouthType', 120, 0, 5, 19, 'E', 'shown value+1 (1..20)'],
  ['mouthPosition', 120, 5, 3, 6, 'E', 'shown 3-value'],
  ['mouthSize', 121, 0, 3, 6, 'E', 'shown 3-value'],
  ['noseType', 121, 3, 3, 7, 'E', 'shown value+1 (1..8)'],
  ['noseWidth', 121, 6, 3, 6, 'E', 'shown 3-value'],
  ['noseHeight', 122, 1, 3, 6, 'E', 'shown 3-value'],
  ['jawType', 122, 4, 3, 7, 'E', 'shown value+1 (1..8)'],
  ['chin', 122, 7, 3, 6, 'E', 'Jaw > Chin, shown 3-value'],
  ['jawLine', 123, 2, 3, 6, 'E', 'shown 3-value'],
  ['overallPosition', 123, 5, 3, 6, 'E', 'Head > Overall position, shown 3-value'],
]

const get = (b, base, [, byte, bit, w]) => { let v = 0; const s = (byte - base) * 8 + bit; for (let i = 0; i < w; i++) v |= ((b[(s + i) >> 3] >> ((s + i) & 7)) & 1) << i; return v }
const put = (b, base, [name, byte, bit, w], v) => {
  if (!Number.isInteger(v) || v < 0 || v >= 1 << w) throw new RangeError(`${name}=${v} (width ${w})`)
  const s = (byte - base) * 8 + bit; for (let i = 0; i < w; i++) { const k = s + i; b[k >> 3] = (b[k >> 3] & ~(1 << (k & 7))) | (((v >> i) & 1) << (k & 7)) }
}
const within = (lo, hi) => FIELDS.filter((f) => f[1] >= lo && f[1] <= hi)
const A = within(90, 111), B = within(115, 123), BY = Object.fromEntries(FIELDS.map((f) => [f[0], f]))
const dec = (set, base) => (b) => Object.fromEntries(set.map((f) => [f[0], get(b, base, f)]))
const enc = (set, base, len) => (o, into = Buffer.alloc(len)) => { for (const f of set) if (o[f[0]] !== undefined) put(into, base, f, o[f[0]]); return into }

/** bytes 90..111 (22 bytes) -> fields */
export const decode = dec(A, 90)
/** fields -> bytes 90..111. Missing fields are 0 unless a buffer to patch is given as 2nd argument. */
export const encode = enc(A, 90, 22)
/** bytes 115..123 (9 bytes) -> skin + "Build" face fields */
export const decodeFace = dec(B, 115)
export const encodeFace = enc(B, 115, 9)
/** whole 124-byte record -> every field of FIELDS */
export const decodeRecord = dec(FIELDS, 0)
/** writes the given fields into a 124-byte record in place; everything else is untouched */
export const applyRecord = (rec, o) => { for (const k in o) { if (!BY[k]) throw new Error('unknown field ' + k); put(rec, 0, BY[k], o[k]) } return rec }

// ---- hairstyle code (field "hair" when specialHair=0). From the editor: first code of every type, the code step and
// the number of values of every row (read at shape 1 / front 1; Straight 1 also at front 10). Inside a type the code is
// mixed radix, most significant first: shape, front, volume, then darkness OR bandana (0 none, 1, 2).
// [name, firstCode, shapes, fronts(shape), volumes, darknesses, bandana allowed up to this front (0 = never)]
export const HAIR_TYPES = [
  ['Bald', 1, 4, () => 1, 1, 1, 0], // code 0 (5 original records) is not selectable in the editor
  ['Crew Cut', 5, 4, () => 5, 1, 4, 0],
  ['Short 1', 85, 4, () => 6, 1, 1, 0],
  ['Short 2', 109, 6, (s) => (s <= 3 ? 10 : 5), 1, 1, 0],
  ['Straight 1', 154, 4, () => 16, 3, 1, 9],
  ['Straight 2', 562, 3, () => 7, 3, 1, 2], // "no bandana from front 3" and the same for Curly 1 from front 6 follow from the
  ['Curly 1', 661, 4, () => 7, 3, 1, 5], //   code steps; the volume/bandana split there is assumed to be like Straight 1
  ['Curly 2', 865, 4, () => 6, 2, 1, 0],
  ['Ponytail 1', 913, 3, () => 4, 3, 1, 0],
  ['Ponytail 2', 949, 3, () => 4, 3, 1, 0],
  ['Dreadlocks', 985, 3, () => 4, 2, 1, 0],
  ['Hairband', 1009, 3, () => 6, 1, 1, 0],
  ['Special Hairstyles 1', 1027, 18, () => 1, 1, 1, 0],
]
/** Largest hairstyle code the editor can produce. 1045..1057 are hidden novelty heads (mascot head, caps) that still load;
 * 1100 crashes the game while loading the model (PPSSPP, same call stack as the build v4 crash). */
export const HAIR_MAX = 1044
const HAIR = [null]
for (const [type, first, shapes, fronts, vols, darks, bf] of HAIR_TYPES) { if (HAIR.length !== first) throw new Error('hair table ' + type)
  for (let shape = 1; shape <= shapes; shape++) for (let front = 1; front <= fronts(shape); front++) for (let volume = 1; volume <= vols; volume++) for (let darkness = 1; darkness <= darks; darkness++) for (let bandana = 0; bandana < (front <= bf ? 3 : 1); bandana++) HAIR.push({ type, shape, front, volume, darkness, bandana }) }
/** hairstyle code -> { type, shape, front, volume, darkness, bandana } as shown in the editor (bandana 0 = none); null if not a hairstyle */
export const hairParts = (code) => (code === 0 ? { ...HAIR[1], code0: true } : HAIR[code] ? { ...HAIR[code] } : null)
/** inverse of hairParts; throws when the combination does not exist */
export function hairCode({ type, shape = 1, front = 1, volume = 1, darkness = 1, bandana = 0 }) {
  const c = HAIR.findIndex((p) => p && p.type === type && p.shape === shape && p.front === front && p.volume === volume && p.darkness === darkness && p.bandana === bandana)
  if (c < 0) throw new RangeError('no such hairstyle: ' + JSON.stringify({ type, shape, front, volume, darkness, bandana })); return c
}

/** skin value -> average tone of the pre-made face textures of that skin (0TEXT faces, cheek area). Light to dark: 0, 1, 4, 2, 5, 3 */
export const SKIN = [{ v: 0, tone: 'fair', rgb: [184, 136, 118] }, { v: 1, tone: 'light (most East Asian originals)', rgb: [176, 124, 97] }, { v: 2, tone: 'brown', rgb: [140, 96, 69] }, { v: 3, tone: 'very dark', rgb: [70, 48, 34] }, { v: 4, tone: 'tan / olive', rgb: [164, 114, 86] }, { v: 5, tone: 'dark brown', rgb: [110, 76, 57] }]

/** Problems that make a record unsafe or meaningless. Empty array = fine. Pass the result of decodeRecord(). */
export function validate(o) {
  const e = []
  for (const [name, , , , max, conf] of FIELDS) if (max !== null && conf === 'E' && o[name] !== undefined && o[name] > max && !(name === 'hair' && o.specialHair)) e.push(`${name}=${o[name]} > ${max}`)
  if (o.specialHair) { if (!(o.hair >= 1 && o.hair <= 1783)) e.push('specialHair=1 needs hair = hair model id 1..1783') }
  else if (o.hair > HAIR_MAX) e.push(`hair=${o.hair} is not a hairstyle code (max ${HAIR_MAX}): the game crashes loading the model. This is what broke build v4`)
  if (o.faceType === 0 && o.faceId) e.push('faceType=0 (Build) with faceId != 0 (harmless: the editor itself leaves one there, but no original record has it)')
  if (o.faceType === 2 && !(o.faceId >= 1 && o.faceId <= 1783)) e.push('faceType=2 needs faceId 1..1783 (1784..1999 are placeholder models)')
  if (o.faceType === 1 || o.faceType === 3) e.push('faceType ' + o.faceType + ' never occurs')
  return e
}
