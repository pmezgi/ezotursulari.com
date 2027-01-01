/** Build'in son adımı: her sayfa için dist/ içine hazır bir HTML dosyası yazar. */
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = 'dist'
type Chunk = { file: string; isEntry?: boolean; css?: string[]; assets?: string[] }

const site = (await import(
  pathToFileURL('.ssr/entry-server.js').href
)) as typeof import('../src/entry-server.tsx')

const base = `/${(process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')
const manifest = JSON.parse(readFileSync(`${DIST}/.vite/manifest.json`, 'utf8')) as Record<string, Chunk>
const entry = Object.values(manifest).find(({ isEntry }) => isEntry)
if (!entry) throw new Error('dist/.vite/manifest.json içinde giriş dosyası bulunamadı')

const assets = {
  scripts: [base + entry.file],
  styles: (entry.css ?? []).map((file) => base + file),
  fonts: (entry.assets ?? [])
    .filter((file) => /(geist|fraunces-latin)-(?!ext)[^/]*\.woff2$/.test(file))
    .map((file) => base + file),
}

function write(path: string, content: string) {
  const target = join(DIST, path)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, content)
}

/** Dosyanın son commit tarihi; git geçmişi yoksa boş. */
function lastModified(source: string): string | undefined {
  try {
    return (
      execFileSync('git', ['log', '-1', '--format=%cI', '--', source], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim() || undefined
    )
  } catch {
    return undefined
  }
}

for (const { path } of site.routes) {
  // /products → products.html: GitHub Pages bunu /products adresinde, yönlendirmeden sunar.
  write(path === '/' ? 'index.html' : `${path.slice(1)}.html`, site.render(path, assets).html)
}

const files = site.textFiles({
  repo: process.env.GITHUB_REPOSITORY ?? 'kullanici/repo',
  branch: process.env.GITHUB_REF_NAME ?? 'main',
  lastModified,
})
for (const [path, content] of Object.entries(files)) write(path, content)

rmSync(`${DIST}/.vite`, { recursive: true })
console.log(`${site.routes.length} sayfa hazır.`)
