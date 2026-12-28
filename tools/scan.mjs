import { openCpk } from './cpk.mjs'
const [iso, name, lba] = process.argv.slice(2)
const c = openCpk(iso, +lba), start = Date.now(), magic = {}, hits = []
const words = ['MESSI', 'RONALDO', 'INIESTA', 'Messi', 'Ronaldo', 'Barcelona', 'BARCELONA', 'Real Madrid']
const pats = words.flatMap((w) => [[w, Buffer.from(w)], [w + '/u16', Buffer.from(w, 'utf16le')]])
let done = 0, errs = 0
for (const f of c.files) {
  if (Date.now() - start > 45000) break
  let b; try { b = c.get(f) } catch (e) { if (!errs++) console.log(name, 'first error', f.name, e.message); continue }
  done++
  const m = b.toString('hex', 0, 4); (magic[m] ??= [0, f.name])[0]++
  const h = pats.filter(([, p]) => b.includes(p)).map(([w, p]) => w + '@' + b.indexOf(p))
  if (h.length) hits.push(`  ${f.name} packed=${f.size} full=${b.length} head=${b.toString('hex', 0, 16)} ${h.join(' ')}`)
}
console.log(`== ${name}: files=${c.files.length} scanned=${done} errors=${errs} align=${c.header.Align} ${Date.now() - start}ms`)
console.log('  sample', c.files.slice(0, 5).map((f) => `${f.name}(${f.size}/${f.full})`).join(' '))
console.log('  magic', JSON.stringify(Object.entries(magic).sort((a, b) => b[1][0] - a[1][0]).slice(0, 12)))
console.log(hits.slice(0, 30).join('\n') || '  no name hits', hits.length > 30 ? `\n  +${hits.length - 30} more` : '')
