// INCOMPLETE. 0TEXT blocks 1402-1559 and the kit files 7287,7290,..,9447 (every 3rd) are 00 06 01 00 blocks whose
// header bytes 0x10..0x1f hold a per-file key h0..h3 (u32 LE). Recovered so far (verified on 690 files: zlib header,
// BTYPE, HLIT range and code-length-code Kraft sums all become valid): stream word0 ^= (h2+h3) & 0x2dd795ac,
// word1 ^= (h3-h1) & 0x5d54fc78. Inflate STILL FAILS later in the code-length table, so more of the stream is
// scrambled by something that is not a simple function of h (no correlation found in words 2..127). unpackBlock throws.
import { inflateSync } from 'node:zlib'
export function maskHead(z, hdr) { // z: zlib stream (modified copy returned), hdr: the 32-byte block header
  const h = [4, 5, 6, 7].map((i) => hdr.readUInt32LE(4 * i)); z = Buffer.from(z)
  if (!(h[0] | h[1] | h[2] | h[3])) return z
  z.writeUInt32LE((z.readUInt32LE(0) ^ ((h[2] + h[3]) & 0x2dd795ac)) >>> 0, 0)
  z.writeUInt32LE((z.readUInt32LE(4) ^ ((h[3] - h[1]) & 0x5d54fc78)) >>> 0, 4)
  return z
}
export const unpackBlock = (r, at = 0) => inflateSync(maskHead(r.subarray(at + 32, at + 32 + r.readUInt32LE(at + 4)), r.subarray(at, at + 32)))
