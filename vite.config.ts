import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite-plus'
import { sitePages } from './scripts/dev-plugin.ts'

// GitHub Pages, alan adı bağlanana kadar siteyi /repo-adi/ altında yayınlar.
// Deploy workflow'u bu yolu BASE_PATH ile verir; alan adı bağlıyken boştur.
const base = `/${(process.env.BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')}/`.replace('//', '/')

export default defineConfig(({ isSsrBuild }) => ({
  base,
  appType: 'custom',
  plugins: [react(), tailwindcss(), sitePages()],
  build: {
    manifest: !isSsrBuild,
    copyPublicDir: !isSsrBuild,
    rollupOptions: isSsrBuild ? {} : { input: 'src/entry-client.tsx' },
  },
  test: { include: ['tests/**/*.test.ts'] },
}))
