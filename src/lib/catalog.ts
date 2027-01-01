import { fold } from './format.ts'
import type { Card } from './types.ts'

export const PRICE_RANGES = [
  { id: '0-150', label: '150 ₺ altı', min: 0, max: 150 },
  { id: '150-300', label: '150 ₺ - 300 ₺', min: 150, max: 300 },
  { id: '300-500', label: '300 ₺ - 500 ₺', min: 300, max: 500 },
  { id: '500', label: '500 ₺ ve üzeri', min: 500, max: Number.POSITIVE_INFINITY },
] as const

export const SORTS = [
  { id: 'featured', label: 'Öne Çıkanlar' },
  { id: 'price-asc', label: 'Fiyat: Artan' },
  { id: 'price-desc', label: 'Fiyat: Azalan' },
] as const

export type SortId = (typeof SORTS)[number]['id']
export type Filters = { categories: string[]; price: string | null; sort: SortId }

export const NO_FILTERS: Filters = { categories: [], price: null, sort: 'featured' }

/** Bir ürün, seçeneklerinden en az biri aralığa giriyorsa listelenir. */
export function filterCards(cards: Card[], { categories, price, sort }: Filters): Card[] {
  const range = PRICE_RANGES.find(({ id }) => id === price)
  const result = cards.filter(
    (card) =>
      (categories.length === 0 || categories.includes(card.categorySlug)) &&
      (!range || card.prices.some((amount) => amount >= range.min && amount <= range.max)),
  )
  if (sort === 'price-asc') result.sort((a, b) => Math.min(...a.prices) - Math.min(...b.prices))
  if (sort === 'price-desc') result.sort((a, b) => Math.max(...b.prices) - Math.max(...a.prices))
  return result
}

/** Tüm kelimeleri içeren ürünler; adında geçenler önce gelir. */
export function searchCards(cards: Card[], query: string): Card[] {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const inTitle = (card: Card) => words.every((word) => fold(card.title).includes(word))
  return cards
    .filter((card) => {
      const text = fold(`${card.title} ${card.categoryTitle} ${card.text ?? ''}`)
      return words.every((word) => text.includes(word))
    })
    .sort((a, b) => Number(inTitle(b)) - Number(inTitle(a)))
}
