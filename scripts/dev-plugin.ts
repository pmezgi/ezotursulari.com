import { readFile } from 'node:fs/promises'
import type { Plugin } from 'vite-plus'

/** `npm run dev` sırasında sayfaları anında render eder; build'de devre dışıdır. */
export function sitePages(): Plugin {
  return {
    name: 'site-pages',
    apply: 'serve',
    configureServer(server) {
      return () => {
        server.middlewares.use(async (req, res, next) => {
          try {
            const path = new URL(req.originalUrl ?? '/', 'http://localhost').pathname
            const site = (await server.ssrLoadModule(
              '/src/entry-server.tsx',
            )) as typeof import('../src/entry-server.tsx')
            if (path === '/admin' || path === '/admin/') {
              res.setHeader('content-type', 'text/html; charset=utf-8')
              return res.end(await readFile('public/admin/index.html'))
            }
            const file = site.textFiles({ repo: 'kullanici/repo', branch: 'main' })[path.slice(1)]
            if (file !== undefined) {
              res.setHeader('content-type', 'text/plain; charset=utf-8')
              return res.end(file)
            }
            const { html, status } = site.render(path, {
              scripts: ['/src/entry-client.tsx'],
              styles: ['/src/styles.css'],
              fonts: [],
            })
            res.statusCode = status
            res.setHeader('content-type', 'text/html; charset=utf-8')
            res.end(await server.transformIndexHtml(path, html))
          } catch (error) {
            next(error)
          }
        })
      }
    },
  }
}
