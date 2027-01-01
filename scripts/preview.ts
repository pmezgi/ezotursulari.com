/** dist/ klasörünü GitHub Pages'in yaptığı gibi sunar (/products → products.html). */
import { existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const base = `/${(process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')
const port = Number(process.env.PORT ?? 4173)
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
}

createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname)
  const file = join('dist', normalize(path.startsWith(base) ? path.slice(base.length - 1) : '/404'))
  const found = [file, `${file}.html`, join(file, 'index.html')].find(
    (name) => existsSync(name) && statSync(name).isFile(),
  )
  const target = found ?? 'dist/404.html'
  response.writeHead(found ? 200 : 404, {
    'content-type': TYPES[extname(target)] ?? 'application/octet-stream',
  })
  response.end(readFileSync(target))
}).listen(port, () => console.log(`http://localhost:${port}${base}`))
