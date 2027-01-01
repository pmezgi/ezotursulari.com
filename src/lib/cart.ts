import { useSyncExternalStore } from 'react'
import { formatPrice } from './format.ts'
import type { CartProduct, Variant } from './types.ts'

export type CartItem = { slug: string; size: string; pack: string; quantity: number }
export type CartLine = CartItem & { product: CartProduct; variant: Variant; total: number }

const STORAGE_KEY = 'ezo-sepet'
export const MAX_QUANTITY = 99

const sameItem = (a: CartItem, b: CartItem) => a.slug === b.slug && a.size === b.size && a.pack === b.pack
const clamp = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantity)))

export function addItem(items: CartItem[], item: CartItem): CartItem[] {
  const existing = items.find((other) => sameItem(other, item))
  if (!existing) return [...items, { ...item, quantity: clamp(item.quantity) }]
  return setQuantity(items, existing, existing.quantity + item.quantity)
}

export const setQuantity = (items: CartItem[], item: CartItem, quantity: number): CartItem[] =>
  items.map((other) => (sameItem(other, item) ? { ...other, quantity: clamp(quantity) } : other))

export const removeItem = (items: CartItem[], item: CartItem): CartItem[] =>
  items.filter((other) => !sameItem(other, item))

/**
 * Sepeti güncel fiyatlarla eşleştirir. Sepette fiyat saklanmaz; satıştan
 * kalkan veya tükenen seçenekler listeye girmez.
 */
export function resolveCart(items: CartItem[], products: CartProduct[]): CartLine[] {
  return items.flatMap((item) => {
    const product = products.find(({ slug }) => slug === item.slug)
    const variant = product?.variants.find(({ size, pack }) => size === item.size && pack === item.pack)
    if (!product || !variant?.inStock) return []
    return [{ ...item, product, variant, total: variant.price * item.quantity }]
  })
}

export const cartTotal = (lines: CartLine[]): number => lines.reduce((sum, line) => sum + line.total, 0)

export function whatsappLink(
  lines: CartLine[],
  { phone, greeting, closing }: { phone: string; greeting: string; closing: string },
): string {
  const message = [
    greeting,
    '',
    ...lines.map(
      (line) =>
        `• ${line.quantity} adet ${line.product.title} (${line.size} / ${line.pack}) - ${formatPrice(line.total)}`,
    ),
    '',
    `Ürün toplamı: ${formatPrice(cartTotal(lines))} (kargo hariç)`,
    ...(closing ? ['', closing] : []),
  ].join('\n')
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}

/* ---- Tarayıcıda saklama ---- */

const EMPTY: CartItem[] = []
const listeners = new Set<() => void>()
let snapshot: { raw: string | null; items: CartItem[] } = { raw: null, items: EMPTY }

export function parseCart(raw: string | null): CartItem[] {
  try {
    const value: unknown = JSON.parse(raw ?? '[]')
    if (!Array.isArray(value)) return EMPTY
    return value.filter(
      (item): item is CartItem =>
        typeof item?.slug === 'string' &&
        typeof item.size === 'string' &&
        typeof item.pack === 'string' &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    )
  } catch {
    return EMPTY
  }
}

// localStorage kapalıysa (ör. bazı gizli modlar) sepet sayfa ömrü boyunca bellekte kalır.
let memory: string | null = null
function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? memory
  } catch {
    return memory
  }
}

function getSnapshot(): CartItem[] {
  const raw = readRaw()
  if (raw !== snapshot.raw) snapshot = { raw, items: parseCart(raw) }
  return snapshot.items
}

export function updateCart(change: (items: CartItem[]) => CartItem[]): void {
  memory = JSON.stringify(change(getSnapshot()))
  try {
    localStorage.setItem(STORAGE_KEY, memory)
  } catch {
    // yukarıdaki nota bakın
  }
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

export const useCart = (): CartItem[] => useSyncExternalStore(subscribe, getSnapshot, () => EMPTY)

const noop = () => () => {}
/** Sunucuda üretilen HTML'de false, tarayıcıda true. */
export const useIsClient = (): boolean =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
