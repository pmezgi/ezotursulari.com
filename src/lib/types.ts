export type Seo = { title: string; description: string }
export type ImageRef = { src: string; alt?: string }
export type Variant = { size: string; pack: string; price: number; sku?: string; inStock: boolean }

export type Product = {
  slug: string
  title: string
  published: boolean
  category: string
  description: string
  images: ImageRef[]
  variants: Variant[]
  badges?: string[]
  ingredients?: string
  allergens?: string
  storage?: string
  shelfLife?: string
  origin?: string
  production?: string
  seo: Seo
}

export type Tone = 'primary' | 'destructive' | 'bestseller' | 'amber' | 'muted'
export type Category = {
  slug: string
  title: string
  order: number
  tone: Tone
  description: string
  seo: Seo
}
export type Collection = {
  slug: string
  title: string
  description: string
  allProducts: boolean
  products?: string[]
  seo: Seo
}

/** Tarayıcıya gönderilen, yolları hazırlanmış görsel. */
export type Picture = { src: string; srcSet: string; width: number; height: number; alt: string }

export type Card = {
  slug: string
  title: string
  categorySlug: string
  categoryTitle: string
  prices: number[]
  picture: Picture
  /** Yalnızca arama sayfasında dolu. */
  text?: string
}

export type CartProduct = {
  slug: string
  title: string
  categoryTitle: string
  picture: Picture
  variants: Variant[]
}

export type Link = { title: string; href: string }

export type Shell = {
  name: string
  tagline: string
  year: number
  announcement: { text: string; linkText?: string; linkUrl?: string } | null
  categories: Link[]
  contact: { email: string; city: string; instagram: string }
  paymentNote: string
}

export type HomeContent = typeof import('../../content/home.json')

export type PageData =
  | {
      kind: 'home'
      home: Omit<HomeContent, 'seo'>
      craftPicture: Picture
      cards: Card[]
      categories: (Link & { tone: Tone; description: string })[]
      instagram: string
    }
  | {
      kind: 'listing'
      hero: boolean
      title: string
      crumb: string
      description: string
      cards: Card[]
      categories: { slug: string; title: string }[]
    }
  | {
      kind: 'product'
      product: Omit<Product, 'images' | 'seo' | 'published'>
      pictures: Picture[]
      category: Link
      shipping: { summary: string; details: string[] }
    }
  | { kind: 'page'; title: string; notice?: string; lead?: string; html: string }
  | { kind: 'search'; cards: Card[] }
  | {
      kind: 'cart'
      products: CartProduct[]
      whatsapp: { phone: string; greeting: string; closing: string }
      cartNote: string
    }
  | { kind: 'not-found'; categories: Link[] }

export type AppProps = { path: string; shell: Shell; page: PageData }
