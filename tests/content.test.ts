import { describe, expect, it } from 'vite-plus/test'
import { render, routes, textFiles } from '../src/entry-server.tsx'
import { findProblems, products } from '../src/lib/content.ts'
import type { Product } from '../src/lib/types.ts'

// Bu testler içeriğin kendisine (fiyat, ürün adı) bağlı değildir; içerik değişince bozulmamalıdır.
const assets = { scripts: [], styles: [], fonts: [] }

describe('içerik', () => {
  it('hatalı ürünü anlaşılır cümlelerle bildirir', () => {
    const [sample] = products as [Product]
    const broken = {
      ...sample,
      category: 'yok',
      images: [{ src: '/images/yok.webp' }],
      variants: [
        { size: '1 L', pack: 'Plastik', price: 0, inStock: true },
        { size: '1 L', pack: 'Plastik', price: 10, inStock: true },
      ],
    }
    const problems = findProblems([broken], [sample.category], () => false).join('\n')
    expect(problems).toContain('"yok" adlı kategori yok')
    expect(problems).toContain('fotoğrafı content/images klasöründe yok')
    expect(problems).toContain('fiyatı sıfırdan büyük')
    expect(problems).toContain('iki kez eklenmiş')
  })

  it('her ürünün sayfası vardır ve hepsi render edilir', () => {
    for (const { slug } of products)
      expect(routes.some(({ path }) => path === `/products/${slug}`)).toBe(true)
    for (const { path } of routes) expect(render(path, assets).html).toContain('<h1')
  })

  it('bilinmeyen adres 404 verir', () => {
    expect(render('/login', assets).status).toBe(404)
  })

  it('sepet ve arama sitemap dışında kalır', () => {
    const { 'sitemap.xml': sitemap = '' } = textFiles({ repo: 'a/b', branch: 'main' })
    expect(sitemap).toContain('/products')
    expect(sitemap).not.toMatch(/\/(cart|search|404)</)
  })
})
