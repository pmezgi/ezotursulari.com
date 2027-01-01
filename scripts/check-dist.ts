/** Yayına çıkmadan önce dist/ içindeki kırık bağlantıları ve eksik etiketleri yakalar. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DIST = 'dist'
const base = `/${(process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')
const problems: string[] = []

const isFile = (path: string) => existsSync(path) && statSync(path).isFile()
function exists(link: string): boolean {
  const path = decodeURIComponent(link.replace(/[?#].*$/, ''))
  if (!path.startsWith(base)) return false
  const file = join(DIST, path.slice(base.length))
  return [file, `${file}.html`, join(file, 'index.html')].some(isFile)
}

const pages = readdirSync(DIST, { recursive: true, encoding: 'utf8' }).filter(
  (file) => file.endsWith('.html') && !file.startsWith('admin'),
)
const titles = new Map<string, string>()

for (const page of pages) {
  const html = readFileSync(join(DIST, page), 'utf8')
  const body = html.replace(/<script[^>]*id="data">[\s\S]*?<\/script>/, '')

  const links = [...body.matchAll(/\s(?:href|src|action)="(\/[^"]*)"/g)].map((match) => match[1] ?? '')
  const sources = [...body.matchAll(/\ssrcset="([^"]*)"/gi)].flatMap((match) =>
    (match[1] ?? '').split(', ').map((item) => item.split(' ')[0] ?? ''),
  )
  for (const link of new Set([...links, ...sources]))
    if (!exists(link)) problems.push(`${page}: kırık bağlantı ${link}`)

  const title = /<title>(.*?)<\/title>/.exec(html)?.[1]
  if (!title) problems.push(`${page}: <title> yok`)
  else if (titles.has(title)) problems.push(`${page}: başlığı ${titles.get(title)} ile aynı`)
  else titles.set(title, page)
  if (!/<meta name="description" content="[^"]+">/.test(html)) problems.push(`${page}: açıklama yok`)
  if ((body.match(/<h1[\s>]/g) ?? []).length !== 1) problems.push(`${page}: tam olarak bir <h1> olmalı`)
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))
    JSON.parse(json ?? '')
}

for (const file of [
  'index.html',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'llms.txt',
  'llms-full.txt',
  'admin/index.html',
  'admin/config.yml',
]) {
  if (!isFile(join(DIST, file))) problems.push(`${file} üretilmemiş`)
}

if (problems.length > 0) {
  console.error(`Sitede ${problems.length} sorun var:\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log(`${pages.length} sayfa kontrol edildi, sorun yok.`)
