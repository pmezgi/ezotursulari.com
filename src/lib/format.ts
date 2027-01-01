const currency = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })

export const formatPrice = (amount: number): string => currency.format(amount)

export function formatPriceRange(prices: number[]): string {
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  return min === max ? formatPrice(min) : `${formatPrice(min)} - ${formatPrice(max)}`
}

const TURKISH: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', ñ: 'n' }

/** "Çalı Fasulye" → "cali fasulye": aramada Türkçe karakter farkını yok sayar. */
export const fold = (text: string): string =>
  text.toLocaleLowerCase('tr').replace(/[çğıöşüñ]/g, (char) => TURKISH[char] ?? char)

/** "1,5 L" → "1-5-l" */
export const slugify = (text: string): string =>
  fold(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
