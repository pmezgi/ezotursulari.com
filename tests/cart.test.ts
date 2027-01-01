import { describe, expect, it } from 'vite-plus/test'
import {
  addItem,
  type CartItem,
  cartTotal,
  MAX_QUANTITY,
  parseCart,
  removeItem,
  resolveCart,
  setQuantity,
  whatsappLink,
} from '../src/lib/cart.ts'
import type { CartProduct } from '../src/lib/types.ts'

const item: CartItem = { slug: 'aci-biber', size: '1 L', pack: 'Plastik', quantity: 2 }
const product: CartProduct = {
  slug: 'aci-biber',
  title: 'Acı Biber Turşusu',
  categoryTitle: 'Acılı',
  picture: { src: '', srcSet: '', width: 1, height: 1, alt: '' },
  variants: [
    { size: '1 L', pack: 'Plastik', price: 488, inStock: true },
    { size: '1 L', pack: 'Cam Kavanoz', price: 610, inStock: false },
  ],
}

describe('sepet', () => {
  it('aynı seçenek eklenince adedi artırır, farklısını ayrı satır yapar', () => {
    const items = addItem([item], { ...item, quantity: 3 })
    expect(items).toEqual([{ ...item, quantity: 5 }])
    expect(addItem(items, { ...item, pack: 'Cam Kavanoz' })).toHaveLength(2)
  })

  it('adedi 1 ile üst sınır arasında tutar', () => {
    expect(setQuantity([item], item, 0)[0]?.quantity).toBe(1)
    expect(addItem([item], { ...item, quantity: 500 })[0]?.quantity).toBe(MAX_QUANTITY)
  })

  it('satırı siler', () => {
    expect(removeItem([item], item)).toEqual([])
  })

  it('güncel fiyatı kullanır; tükenen ve kaldırılan ürünleri atlar', () => {
    const lines = resolveCart(
      [item, { ...item, pack: 'Cam Kavanoz' }, { ...item, size: '5 L' }, { ...item, slug: 'yok' }],
      [product],
    )
    expect(lines).toHaveLength(1)
    expect(cartTotal(lines)).toBe(976)
  })

  it('bozuk kayıtlı veriyi yok sayar', () => {
    expect(parseCart('{bozuk')).toEqual([])
    expect(parseCart('{"a":1}')).toEqual([])
    expect(parseCart(JSON.stringify([null, { ...item, quantity: -1 }, item]))).toEqual([item])
  })

  it('WhatsApp bağlantısına sepetin tamamını yazar', () => {
    const link = new URL(
      whatsappLink(resolveCart([item], [product]), {
        phone: '+90 539 658 14 08',
        greeting: 'Merhaba & selam',
        closing: 'Ad Soyad:',
      }),
    )
    expect(link.origin + link.pathname).toBe('https://wa.me/905396581408')
    expect(link.searchParams.get('text')).toBe(
      'Merhaba & selam\n\n• 2 adet Acı Biber Turşusu (1 L / Plastik) - ₺976,00\n\nÜrün toplamı: ₺976,00 (kargo hariç)\n\nAd Soyad:',
    )
  })
})
