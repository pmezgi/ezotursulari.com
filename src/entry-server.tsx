/** Tüm sayfaları HTML'e, yardımcı dosyaları metne çevirir. Yalnızca build sırasında çalışır. */
import { renderToString } from 'react-dom/server'
import { App } from './app.tsx'
import { cmsConfig } from './cms.ts'
import { ANNOUNCEMENT_KEY } from './components/layout.tsx'
import {
  categories,
  collections,
  home,
  pages,
  picture,
  products,
  shareImagePath,
  site,
} from './lib/content.ts'
import type { Card, Category, Link, PageData, Product, Shell } from './lib/types.ts'
import { url } from './lib/url.ts'
import { llms, llmsFull } from './llms.ts'
import { absolute, breadcrumbs, collectionPage, faqPage, organization, productGroup, website } from './seo.ts'

type Route = {
  path: string
  title: string
  description: string
  page: PageData
  /** İçeriğin geldiği dosya; sitemap'teki güncelleme tarihi buradan bulunur. */
  source?: string
  schema?: object[]
  shareImage?: string
  index?: boolean
}

export type Assets = { scripts: string[]; styles: string[]; fonts: string[] }

const categoryOf = (product: Product): Category => {
  const category = categories.find(({ slug }) => slug === product.category)
  if (!category) throw new Error(`Kategori yok: ${product.category}`)
  return category
}

const firstPicture = ({ images, title }: Product) => picture(images[0] ?? { src: '' }, title)

const toCard = (product: Product): Card => ({
  slug: product.slug,
  title: product.title,
  categorySlug: product.category,
  categoryTitle: categoryOf(product).title,
  prices: product.variants.map(({ price }) => price),
  picture: firstPicture(product),
})

const categoryLinks: Link[] = categories.map(({ title, slug }) => ({ title, href: `/categories/${slug}` }))

const shell: Shell = {
  name: site.name,
  tagline: site.tagline,
  year: new Date().getFullYear(),
  announcement: site.announcement.enabled ? site.announcement : null,
  categories: categoryLinks,
  contact: site.contact,
  paymentNote: site.paymentNote,
}

function homeRoute(): Route {
  const { seo, ...content } = home
  return {
    path: '/',
    ...seo,
    source: 'content/home.json',
    schema: [organization(), website(), faqPage()],
    page: {
      kind: 'home',
      home: content,
      craftPicture: picture(home.craft.image),
      cards: products.map(toCard),
      categories: categories.map(({ title, slug, tone, description }) => ({
        title,
        href: `/categories/${slug}`,
        tone,
        description,
      })),
      instagram: site.contact.instagram,
    },
  }
}

function listingRoute(
  path: string,
  { title, description, seo }: Pick<Category, 'title' | 'description' | 'seo'>,
  items: Product[],
  source: string,
): Route {
  return {
    path,
    title: seo.title,
    description: seo.description,
    source,
    shareImage: items[0]?.images[0] && shareImagePath(items[0].images[0]),
    schema: [breadcrumbs([{ title, href: path }]), collectionPage(path, title, seo.description, items)],
    page: {
      kind: 'listing',
      hero: false,
      title,
      crumb: title,
      description,
      cards: items.map(toCard),
      categories: [],
    },
  }
}

function allProductsRoute(): Route {
  const title = 'Tüm Ürünler'
  const description = 'İlaçsız sebzelerle, katkısız hazırlanan turşularımızın tamamı.'
  const route = listingRoute(
    '/products',
    { title, description, seo: { title, description } },
    products,
    'content/products',
  )
  const { page } = route
  if (page.kind !== 'listing') return route
  return {
    ...route,
    shareImage: undefined,
    page: {
      ...page,
      hero: true,
      crumb: 'Ürünler',
      categories: categories.map(({ slug, title: name }) => ({ slug, title: name })),
    },
  }
}

function productRoute(product: Product): Route {
  const { images, seo, published: _, ...rest } = product
  const path = `/products/${product.slug}`
  const category = categoryOf(product)
  const categoryLink = { title: category.title, href: `/categories/${category.slug}` }
  return {
    path,
    ...seo,
    source: `content/products/${product.slug}.json`,
    shareImage: images[0] && shareImagePath(images[0]),
    schema: [
      productGroup(product, category.title),
      breadcrumbs([categoryLink, { title: product.title, href: path }]),
    ],
    page: {
      kind: 'product',
      product: rest,
      pictures: images.map((image) => picture(image, product.title)),
      category: categoryLink,
      shipping: { summary: site.shipping.summary, details: site.shipping.details },
    },
  }
}

const notFound: Route = {
  path: '/404',
  title: 'Sayfa bulunamadı',
  description: 'Aradığınız sayfa mevcut değil veya taşınmış olabilir.',
  index: false,
  page: { kind: 'not-found', categories: categoryLinks },
}

export const routes: Route[] = [
  homeRoute(),
  allProductsRoute(),
  ...products.map(productRoute),
  ...categories.map((category) =>
    listingRoute(
      `/categories/${category.slug}`,
      category,
      products.filter((product) => product.category === category.slug),
      `content/categories/${category.slug}.json`,
    ),
  ),
  ...collections.map((collection) =>
    listingRoute(
      `/collections/${collection.slug}`,
      collection,
      collection.allProducts ? products : products.filter(({ slug }) => collection.products?.includes(slug)),
      `content/collections/${collection.slug}.json`,
    ),
  ),
  ...pages.map(
    ({ slug, title, description, notice, lead, html }): Route => ({
      path: `/${slug}`,
      title,
      description,
      source: `content/pages/${slug}.md`,
      schema: [breadcrumbs([{ title, href: `/${slug}` }])],
      page: { kind: 'page', title, notice, lead, html },
    }),
  ),
  {
    path: '/search',
    title: 'Ürün ara',
    description: 'Ezo Turşuları ürünlerinde arama yapın.',
    index: false,
    page: {
      kind: 'search',
      cards: products.map((product) => ({
        ...toCard(product),
        text: `${product.description} ${product.ingredients ?? ''}`,
      })),
    },
  },
  {
    path: '/cart',
    title: 'Sepetim',
    description: 'Sepetinizdeki ürünler.',
    index: false,
    page: {
      kind: 'cart',
      cartNote: site.shipping.cartNote,
      whatsapp: site.whatsapp,
      products: products.map((product) => ({
        slug: product.slug,
        title: product.title,
        categoryTitle: categoryOf(product).title,
        picture: firstPicture(product),
        variants: product.variants,
      })),
    },
  },
  notFound,
]

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const toJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c')

function head(route: Route, { scripts, styles, fonts }: Assets): string {
  const title = escapeHtml(route.path === '/' ? route.title : `${route.title} | ${site.name}`)
  const description = escapeHtml(route.description)
  const image = absolute(route.shareImage ?? '/og.png')
  const indexable = route.index !== false
  const announcement = site.announcement.enabled ? site.announcement.text : ''
  return [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    indexable
      ? '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">'
      : '<meta name="robots" content="noindex, follow">',
    ...(indexable ? [`<link rel="canonical" href="${absolute(route.path)}">`] : []),
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${escapeHtml(site.name)}">`,
    '<meta property="og:locale" content="tr_TR">',
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${absolute(route.path)}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="theme-color" content="#F5EFE1">',
    `<link rel="icon" href="${url('/favicon.ico')}" sizes="48x48">`,
    `<link rel="icon" href="${url('/icon.svg')}" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="${url('/apple-touch-icon.png')}">`,
    `<link rel="manifest" href="${url('/site.webmanifest')}">`,
    ...fonts.map((href) => `<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`),
    ...styles.map((href) => `<link rel="stylesheet" href="${href}">`),
    // Kapatılan duyuru, sayfa çizilmeden önce gizlenir.
    `<script>try{if(localStorage.getItem(${toJson(ANNOUNCEMENT_KEY)})===${toJson(announcement)})document.documentElement.dataset.announcementDismissed=""}catch{}</script>`,
    ...scripts.map((src) => `<script type="module" src="${src}"></script>`),
    ...(route.schema ?? []).map((data) => `<script type="application/ld+json">${toJson(data)}</script>`),
  ].join('\n')
}

export function render(path: string, assets: Assets): { html: string; status: number } {
  const wanted = path.length > 1 ? path.replace(/\/$/, '') : path
  const route = routes.find((candidate) => candidate.path === wanted) ?? notFound
  const props = { path: route.path, shell, page: route.page }
  const html = `<!doctype html>
<html lang="tr">
<head>
${head(route, assets)}
</head>
<body class="min-h-dvh font-sans">
<div id="root">${renderToString(<App {...props} />)}</div>
<script type="application/json" id="data">${toJson(props)}</script>
</body>
</html>
`
  return { html, status: route === notFound ? 404 : 200 }
}

const webManifest = () =>
  JSON.stringify(
    {
      name: site.name,
      short_name: 'Ezo',
      icons: [
        { src: url('/icon.svg'), sizes: 'any', type: 'image/svg+xml' },
        { src: url('/apple-touch-icon.png'), sizes: '180x180', type: 'image/png' },
        { src: url('/logo.png'), sizes: '512x512', type: 'image/png' },
      ],
      start_url: url('/'),
      theme_color: '#F5EFE1',
      background_color: '#F5EFE1',
      display: 'browser',
      lang: 'tr',
    },
    null,
    2,
  )

function sitemap(lastModified: (source: string) => string | undefined): string {
  const entries = routes
    .filter(({ index }) => index !== false)
    .map(({ path, source }) => {
      const date = source && lastModified(source)
      return `<url><loc>${absolute(path)}</loc>${date ? `<lastmod>${date}</lastmod>` : ''}</url>`
    })
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`
}

/** HTML dışındaki dosyalar: dosya yolu → içerik */
export function textFiles({
  repo,
  branch,
  lastModified = () => undefined,
}: {
  repo: string
  branch: string
  lastModified?: (source: string) => string | undefined
}): Record<string, string> {
  return {
    'robots.txt': `User-agent: *\nAllow: /\n\nSitemap: ${absolute('/sitemap.xml')}\n`,
    'sitemap.xml': sitemap(lastModified),
    'llms.txt': llms(),
    'llms-full.txt': llmsFull(),
    'site.webmanifest': webManifest(),
    'admin/config.yml': cmsConfig({ repo, branch }),
  }
}
