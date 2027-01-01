/**
 * content/images içindeki fotoğrafları web için küçültür (public/img) ve
 * sitenin kullandığı listeyi (src/generated/images.json) üretir.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, parse } from 'node:path'
import sharp from 'sharp'

const SOURCE = 'content/images'
const OUTPUT = 'public/img'
const WIDTHS = [160, 480, 800, 1200, 1600]

type Entry = { name: string; widths: number[]; width: number; height: number }

mkdirSync(OUTPUT, { recursive: true })
mkdirSync('src/generated', { recursive: true })

const manifest: Record<string, Entry> = {}
const keep = new Set<string>()
const files = readdirSync(SOURCE).filter((file) => !file.startsWith('.'))

async function write(target: string, make: () => Promise<Buffer>) {
  keep.add(target)
  const path = join(OUTPUT, target)
  if (!existsSync(path)) writeFileSync(path, await make())
}

async function processImage(file: string) {
  const input = readFileSync(join(SOURCE, file))
  const hash = createHash('sha256').update(input).digest('hex').slice(0, 8)
  const slug = parse(file)
    .name.normalize('NFKD')
    .replace(/ı/g, 'i')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .toLowerCase()
  const name = `${slug}-${hash}`
  let size: { width: number; height: number }
  try {
    const { autoOrient } = await sharp(input).metadata()
    size = autoOrient
  } catch {
    throw new Error(
      `"${SOURCE}/${file}" açılamadı. Fotoğrafı JPG, PNG veya WebP olarak yükleyin (HEIC desteklenmez).`,
    )
  }
  const largest = Math.min(size.width, 1600)
  const widths = [...new Set([...WIDTHS.filter((width) => width < largest), largest])]
  for (const width of widths) {
    await write(`${name}-${width}.webp`, () =>
      sharp(input).autoOrient().resize({ width }).webp({ quality: 78 }).toBuffer(),
    )
  }
  // Sosyal medya paylaşım görseli
  await write(`${name}-og.jpg`, () =>
    sharp(input)
      .autoOrient()
      .resize(1200, 630, { fit: 'contain', background: '#F5EFE1' })
      .flatten({ background: '#F5EFE1' })
      .jpeg({ quality: 80 })
      .toBuffer(),
  )
  manifest[`/images/${file.normalize('NFC')}`] = { name, widths, ...size }
}

// Aynı anda 4 fotoğraf
const queue = [...files]
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let file = queue.shift(); file; file = queue.shift()) await processImage(file)
  }),
)

for (const file of readdirSync(OUTPUT)) if (!keep.has(file)) rmSync(join(OUTPUT, file))

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)))
writeFileSync('src/generated/images.json', `${JSON.stringify(sorted, null, 2)}\n`)
console.log(`${files.length} fotoğraf hazır (${keep.size} dosya).`)
