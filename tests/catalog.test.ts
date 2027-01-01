import { describe, expect, it } from 'vite-plus/test'
import { filterCards, NO_FILTERS, searchCards } from '../src/lib/catalog.ts'
import { formatPriceRange, slugify } from '../src/lib/format.ts'
import type { Card } from '../src/lib/types.ts'

const card = (slug: string, title: string, categorySlug: string, prices: number[], text = ''): Card => ({
  slug,
  title,
  categorySlug,
  categoryTitle: categorySlug,
  prices,
  text,
  picture: { src: '', srcSet: '', width: 1, height: 1, alt: '' },
})
const cards = [
  card('karisik', 'Karışık Turşu', 'karisik', [440, 2500], 'lahana, havuç, biber'),
  card('kil-biber', 'Kıl Biber Turşusu', 'klasik', [360, 610]),
  card('havuc', 'Havuç Turşusu', 'fermente', [280, 470]),
]
const slugs = (list: Card[]) => list.map(({ slug }) => slug)

describe('ürün listesi', () => {
  it('kategori ve fiyat aralığına göre süzer', () => {
    expect(slugs(filterCards(cards, { ...NO_FILTERS, categories: ['klasik', 'fermente'] }))).toEqual([
      'kil-biber',
      'havuc',
    ])
    expect(slugs(filterCards(cards, { ...NO_FILTERS, price: '150-300' }))).toEqual(['havuc'])
    expect(slugs(filterCards(cards, { ...NO_FILTERS, price: '500' }))).toEqual(['karisik', 'kil-biber'])
  })

  it('fiyata göre sıralar, asıl listeyi bozmaz', () => {
    expect(slugs(filterCards(cards, { ...NO_FILTERS, sort: 'price-asc' }))).toEqual([
      'havuc',
      'kil-biber',
      'karisik',
    ])
    expect(slugs(cards)).toEqual(['karisik', 'kil-biber', 'havuc'])
  })

  it('Türkçe karakter ve büyük harf farkını yok sayarak arar', () => {
    expect(slugs(searchCards(cards, 'HAVUC'))).toEqual(['havuc', 'karisik'])
    expect(slugs(searchCards(cards, 'kil biber'))).toEqual(['kil-biber'])
    expect(searchCards(cards, '  ')).toEqual([])
  })
})

describe('biçimlendirme', () => {
  it('fiyat aralığını Türkçe yazar', () => {
    expect(formatPriceRange([440, 2500])).toBe('₺440,00 - ₺2.500,00')
    expect(formatPriceRange([450])).toBe('₺450,00')
  })
  it('adres için sadeleştirir', () => {
    expect(slugify('1,5 L')).toBe('1-5-l')
    expect(slugify('Çalı Fasulye İÇİ')).toBe('cali-fasulye-ici')
  })
})
