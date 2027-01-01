/** content/ klasörünü okur ve doğrular. Yalnızca build sırasında çalışır, tarayıcıya gitmez. */
import { marked } from 'marked'
import { parse as parseYaml } from 'yaml'
import home from '../../content/home.json'
import site from '../../content/site.json'
import images from '../generated/images.json'
import type { Category, Collection, ImageRef, Picture, Product } from './types.ts'
import { url } from './url.ts'

export { home, site }

type ImageEntry = { name: string; widths: number[]; width: number; height: number }
const imageEntries = images as Record<string, ImageEntry>

const load = <T>(files: Record<string, unknown>): (T & { slug: string })[] =>
  Object.entries(files).map(([path, data]) => ({
    ...(data as T),
    slug: path.replace(/^.*\/|\.\w+$/g, ''),
  }))

const allProducts = load<Product>(
  import.meta.glob('../../content/products/*.json', { eager: true, import: 'default' }),
)
const byTitle = (a: { title: string }, b: { title: string }) => a.title.localeCompare(b.title, 'tr')

export const categories = load<Category>(
  import.meta.glob('../../content/categories/*.json', { eager: true, import: 'default' }),
).sort((a, b) => a.order - b.order)
export const collections = load<Collection>(
  import.meta.glob('../../content/collections/*.json', { eager: true, import: 'default' }),
)

/** İçerik hatalarını, teknik olmayan birinin anlayacağı cümlelerle listeler. */
export function findProblems(
  products: Product[],
  categorySlugs: string[],
  imageExists: (src: string) => boolean,
): string[] {
  const problems: string[] = []
  for (const product of products) {
    const at = `content/products/${product.slug}.json:`
    if (!/^[a-z0-9-]+$/.test(product.slug))
      problems.push(`${at} dosya adı yalnızca küçük harf, rakam ve tire içermeli`)
    if (!product.title) problems.push(`${at} ürün adı boş`)
    if (!product.description) problems.push(`${at} açıklama boş`)
    if (!product.seo?.title || !product.seo.description)
      problems.push(`${at} Google başlığı veya açıklaması boş`)
    if (!categorySlugs.includes(product.category))
      problems.push(`${at} "${product.category}" adlı kategori yok`)
    if (!product.images?.length) problems.push(`${at} en az bir fotoğraf gerekli`)
    for (const { src } of product.images ?? []) {
      if (!imageExists(src)) problems.push(`${at} "${src}" fotoğrafı content/images klasöründe yok`)
    }
    if (!product.variants?.length) problems.push(`${at} en az bir boyut/fiyat gerekli`)
    const seen = new Set<string>()
    for (const { size, pack, price } of product.variants ?? []) {
      const name = `${size} / ${pack}`
      if (!size || !pack) problems.push(`${at} boyut veya ambalaj boş`)
      if (typeof price !== 'number' || !(price > 0))
        problems.push(`${at} ${name} fiyatı sıfırdan büyük bir sayı olmalı`)
      if (seen.has(name)) problems.push(`${at} ${name} iki kez eklenmiş`)
      seen.add(name)
    }
  }
  return problems
}

const published = allProducts.filter((product) => product.published)
const problems = findProblems(
  published,
  categories.map(({ slug }) => slug),
  (src) => src in imageEntries,
)
if (!/^\+?\d{11,14}$/.test(site.whatsapp.phone.replace(/\s/g, ''))) {
  problems.push('content/site.json: WhatsApp numarası ülke koduyla yazılmalı, ör. +905551112233')
}
for (const { slug, products = [] } of collections) {
  for (const name of products) {
    if (!allProducts.some((product) => product.slug === name)) {
      problems.push(`content/collections/${slug}.json: "${name}" adlı ürün yok`)
    }
  }
}
if (problems.length > 0) throw new Error(`İçerikte düzeltilmesi gerekenler var:\n- ${problems.join('\n- ')}`)

export const products: Product[] = published.sort(byTitle)

const imageEntry = (src: string): ImageEntry => {
  const entry = imageEntries[src]
  if (!entry) throw new Error(`"${src}" fotoğrafı content/images klasöründe yok`)
  return entry
}

export function picture({ src, alt }: ImageRef, fallbackAlt = ''): Picture {
  const { name, widths, width, height } = imageEntry(src)
  return {
    src: url(`/img/${name}-${widths.find((value) => value >= 800) ?? widths.at(-1)}.webp`),
    srcSet: widths.map((value) => `${url(`/img/${name}-${value}.webp`)} ${value}w`).join(', '),
    width,
    height,
    alt: alt || fallbackAlt,
  }
}

/** Arama motorları ve sosyal medya için görsel yolları (kök klasör eklenmemiş). */
export const fullImagePath = ({ src }: ImageRef): string => {
  const { name, widths } = imageEntry(src)
  return `/img/${name}-${widths.at(-1)}.webp`
}
export const shareImagePath = ({ src }: ImageRef): string => `/img/${imageEntry(src).name}-og.jpg`

type Page = { slug: string; title: string; description: string; notice?: string; lead?: string; html: string }

function parsePage(path: string, raw: string): Page {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!match) throw new Error(`${path}: dosyanın başındaki --- bölümü eksik`)
  const fields = parseYaml(match[1] ?? '') as Partial<Omit<Page, 'slug' | 'html'>>
  const { title, description, notice, lead } = fields
  if (!title || !description) throw new Error(`${path}: title ve description alanları zorunlu`)
  const html = (marked.parse(match[2] ?? '', { async: false }) as string).replace(
    /href="(\/[^"]*)"/g,
    (_, href: string) => `href="${url(href)}"`,
  )
  return { slug: path.replace(/^.*\/|\.md$/g, ''), title, description, notice, lead, html }
}

export const pages = Object.entries(
  import.meta.glob<string>('../../content/pages/*.md', { eager: true, query: '?raw', import: 'default' }),
).map(([path, raw]) => parsePage(path, raw))
