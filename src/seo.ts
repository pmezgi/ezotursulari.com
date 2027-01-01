/** Arama motorları için yapılandırılmış veri (schema.org JSON-LD). */
import { fullImagePath, home, site } from './lib/content.ts'
import { slugify } from './lib/format.ts'
import type { Product } from './lib/types.ts'

export const absolute = (path: string): string => site.url.replace(/\/$/, '') + (path === '/' ? '/' : path)

const ORGANIZATION = { '@id': absolute('/#organization') }
const WEBSITE = { '@id': absolute('/#website') }

export const organization = () => ({
  '@context': 'https://schema.org',
  '@type': 'OnlineStore',
  ...ORGANIZATION,
  name: site.name,
  alternateName: ['Ezo', 'ezotursulari.com'],
  url: absolute('/'),
  description: site.description,
  logo: { '@type': 'ImageObject', url: absolute('/logo.png'), width: 512, height: 512 },
  image: absolute('/logo.png'),
  sameAs: [`https://instagram.com/${site.contact.instagram}`],
  address: { '@type': 'PostalAddress', addressLocality: site.contact.city, addressCountry: 'TR' },
  areaServed: { '@type': 'Country', name: 'TR' },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    email: site.contact.email,
    telephone: site.whatsapp.phone,
    availableLanguage: 'tr-TR',
    areaServed: 'TR',
  },
  hasMerchantReturnPolicy: {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'TR',
    returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
    merchantReturnLink: absolute('/kargo-iade'),
  },
})

export const website = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  ...WEBSITE,
  name: site.name,
  alternateName: ['Ezo', 'ezotursulari.com'],
  url: absolute('/'),
  inLanguage: 'tr-TR',
  publisher: ORGANIZATION,
})

export const faqPage = () => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: home.faq.items.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
})

export const breadcrumbs = (items: { title: string; href: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ title: 'Ana Sayfa', href: '/' }, ...items].map(({ title, href }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: title,
    item: absolute(href),
  })),
})

export const collectionPage = (path: string, name: string, description: string, products: Product[]) => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': absolute(path),
  url: absolute(path),
  name,
  description,
  inLanguage: 'tr-TR',
  isPartOf: WEBSITE,
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: products.length,
    itemListElement: products.map(({ slug, title }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: absolute(`/products/${slug}`),
      name: title,
    })),
  },
})

export function productGroup(product: Product, categoryTitle: string) {
  const url = absolute(`/products/${product.slug}`)
  const images = product.images.map((image) => absolute(fullImagePath(image)))
  const { fee, minDays, maxDays } = site.shipping
  const shippingDetails = {
    '@type': 'OfferShippingDetails',
    shippingRate: { '@type': 'MonetaryAmount', value: fee, currency: 'TRY' },
    shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'TR' },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      transitTime: { '@type': 'QuantitativeValue', minValue: minDays, maxValue: maxDays, unitCode: 'DAY' },
    },
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'ProductGroup',
    '@id': `${url}#product`,
    name: product.title,
    description: product.seo.description,
    url,
    image: images,
    brand: { '@type': 'Brand', name: site.name },
    category: categoryTitle,
    productGroupID: product.slug,
    variesBy: ['https://schema.org/size', 'https://schema.org/material'],
    hasVariant: product.variants.map(({ size, pack, price, sku, inStock }) => ({
      '@type': 'Product',
      name: `${product.title} – ${size} · ${pack}`,
      sku: sku || `${product.slug}-${slugify(size)}-${slugify(pack)}`,
      size,
      material: pack,
      image: images[0],
      offers: {
        '@type': 'Offer',
        url: `${url}?boyut=${slugify(size)}&ambalaj=${slugify(pack)}`,
        price,
        priceCurrency: 'TRY',
        availability: `https://schema.org/${inStock ? 'InStock' : 'OutOfStock'}`,
        itemCondition: 'https://schema.org/NewCondition',
        seller: ORGANIZATION,
        ...(fee > 0 ? { shippingDetails } : {}),
      },
    })),
  }
}
