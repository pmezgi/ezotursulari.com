/** Yapay zekâ asistanları için düz metin özetler: llms.txt ve llms-full.txt */
import { categories, home, pages, products, site } from './lib/content.ts'
import type { Product } from './lib/types.ts'
import { absolute } from './seo.ts'

const lira = new Intl.NumberFormat('tr-TR')
const options = ({ variants }: Product) =>
  variants
    .map(
      ({ size, pack, price, inStock }) =>
        `${size} ${pack} ₺${lira.format(price)}${inStock ? '' : ' (tükendi)'}`,
    )
    .join(' · ')

const intro = `# ${site.name}\n\n> ${site.description}`

const ordering = `## Sipariş, ödeme ve teslimat

- Sipariş: ürünler sepete eklenir, sepet sayfasındaki "WhatsApp ile Devam Et" düğmesi hazır sipariş mesajını açar.
- Ödeme: havale/EFT. Sipariş sonrası iletilen IBAN'a ödeme yapıldığında sipariş hazırlanmaya başlar.
${site.shipping.details.map((text) => `- ${text}`).join('\n')}
- Ayrıntılar: [Kargo & İade](${absolute('/kargo-iade')})`

const links = () => `## Önemli sayfalar

- [Tüm ürünler](${absolute('/products')})
${categories.map(({ title, slug }) => `- [Kategori: ${title}](${absolute(`/categories/${slug}`)})`).join('\n')}
${pages.map(({ title, slug }) => `- [${title}](${absolute(`/${slug}`)})`).join('\n')}

## İletişim

- WhatsApp: [${site.whatsapp.phone}](https://wa.me/${site.whatsapp.phone.replace(/\D/g, '')})
- Instagram: [@${site.contact.instagram}](https://instagram.com/${site.contact.instagram})
- E-posta: [${site.contact.email}](mailto:${site.contact.email})
- Konum: ${site.contact.city}`

export const llms = () => `${intro}

## Ürünler

${products.map((product) => `- [${product.title}](${absolute(`/products/${product.slug}`)}): ${options(product)}`).join('\n')}

${ordering}

${links()}

## Optional

- [llms-full.txt](${absolute('/llms-full.txt')}): ürün açıklamaları, içerik ve saklama bilgileri, sık sorulan soruların yanıtları
`

export const llmsFull = () => `${intro}

## Ürünler

${products
  .map((product) => {
    const facts: [string, string | undefined][] = [
      ['Kategori', categories.find(({ slug }) => slug === product.category)?.title],
      ['Seçenekler ve fiyatlar', options(product)],
      ['İçindekiler', product.ingredients],
      ['Alerjen', product.allergens],
      ['Saklama Koşulları', product.storage],
      ['Raf Ömrü', product.shelfLife],
      ['Menşei', product.origin],
      ['Üretim Şekli', product.production],
      ['Özellikler', product.badges?.join(', ')],
    ]
    const list = facts.flatMap(([name, value]) => (value ? [`- ${name}: ${value}`] : [])).join('\n')
    return `### [${product.title}](${absolute(`/products/${product.slug}`)})\n\n${list}\n\n${product.description}`
  })
  .join('\n\n')}

${ordering}

## Sık sorulan sorular

${home.faq.items.map(({ question, answer }) => `### ${question}\n\n${answer}`).join('\n\n')}

${links()}
`
