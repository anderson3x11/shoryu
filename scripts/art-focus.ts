// Where the character sits in each full art (public/characters/full/*.png), so the Top 8 cards
// frame the character rather than the whole image (some arts put the fighter in a corner, with
// smoke or splashes filling the rest). Rerun after adding a character's art:
//   npx tsx scripts/art-focus.ts
// The box spans the 0.3th to 99.7th percentile of fully opaque pixels on each axis: the body is solid,
// splashes and smoke are mostly translucent. cx is the median opaque column, where the card centers
// (the box center drifts toward big opaque effects). Values are fractions of the image size.
import { readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const dir = join(process.cwd(), 'public', 'characters', 'full')
const R = 200 // analysis resolution (width)

function median(counts: number[]): number {
  const total = counts.reduce((a, b) => a + b, 0)
  let acc = 0, i = 0
  while (i < counts.length - 1 && (acc += counts[i]) < total / 2) i++
  return i / counts.length
}

function span(counts: number[]): [number, number] {
  const total = counts.reduce((a, b) => a + b, 0)
  let acc = 0, a = 0, b = counts.length - 1
  for (let i = 0; i < counts.length; i++) { acc += counts[i]; if (acc >= total * 0.003) { a = i; break } }
  acc = 0
  for (let i = counts.length - 1; i >= 0; i--) { acc += counts[i]; if (acc >= total * 0.003) { b = i; break } }
  return [a / counts.length, (b + 1) / counts.length]
}

async function main() {
  const out: Record<string, { w: number; h: number; box: number[]; cx: number }> = {}
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.png')).sort()) {
    const img = sharp(join(dir, file))
    const { width = 0, height = 0 } = await img.metadata()
    const { data, info } = await img.resize(R).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const cols = new Array(info.width).fill(0)
    const rows = new Array(info.height).fill(0)
    for (let i = 0; i < info.width * info.height; i++) {
      if (data[i * 4 + 3] > 250) { cols[i % info.width]++; rows[Math.floor(i / info.width)]++ }
    }
    const [x0, x1] = span(cols)
    const [y0, y1] = span(rows)
    out[file.replace('.png', '')] = { w: width, h: height, box: [x0, y0, x1, y1].map((v) => Math.round(v * 1000) / 1000), cx: Math.round(median(cols) * 1000) / 1000 }
  }
  writeFileSync(join(process.cwd(), 'lib', 'data', 'art-focus.json'), JSON.stringify(out) + '\n')
  console.log(Object.entries(out).map(([k, v]) => `${k} ${v.box.join(',')}`).join('\n'))
}

main()
