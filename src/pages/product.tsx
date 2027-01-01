import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Icon } from '../components/icon.tsx'
import { A, Breadcrumb, buttonClass, CloseButton, Img, QuantityPicker } from '../components/ui.tsx'
import { addItem, MAX_QUANTITY, updateCart } from '../lib/cart.ts'
import { formatPrice, formatPriceRange, slugify } from '../lib/format.ts'
import type { PageData, Picture, Variant } from '../lib/types.ts'

type Props = Extract<PageData, { kind: 'product' }>
type Option = 'size' | 'pack'
type Selection = Record<Option, string | null>

const unique = (values: string[]) => [...new Set(values)]
const only = (values: string[]) => (values.length === 1 ? (values[0] ?? null) : null)

export function ProductPage({ product, pictures, category, shipping }: Props) {
  const details = [
    ['İçindekiler', product.ingredients],
    ['Alerjen', product.allergens],
    ['Saklama Koşulları', product.storage],
    ['Raf Ömrü', product.shelfLife],
    ['Menşei', product.origin],
    ['Üretim Şekli', product.production],
  ].filter((row): row is [string, string] => Boolean(row[1]))

  return (
    <div className="container-content py-4 sm:py-6 lg:py-10">
      <Breadcrumb
        items={[{ title: 'Ana Sayfa', href: '/' }, category, { title: product.title }]}
        className="mb-6 hidden sm:block"
      />
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0 lg:sticky lg:top-[calc(var(--header-height)_+_2rem)] lg:self-start">
          <Gallery title={product.title} pictures={pictures} />
        </div>
        <div className="min-w-0">
          <A
            href={category.href}
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            {category.title}
          </A>
          <h1 className="mt-3 text-balance text-h1">{product.title}</h1>
          {product.badges && product.badges.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {product.badges.map((badge) => (
                <li
                  key={badge}
                  className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                >
                  <Icon name="check" className="h-3.5 w-3.5 shrink-0 text-primary" />
                  {badge}
                </li>
              ))}
            </ul>
          )}

          <PurchaseForm product={product} shippingSummary={shipping.summary} />

          <section aria-labelledby="fiyatlar" className="mt-7 rounded-card border border-border">
            <h2 id="fiyatlar" className="border-b border-border px-4 py-3 text-sm font-medium">
              Boyut ve fiyatlar
            </h2>
            <dl className="divide-y divide-border text-sm">
              {product.variants.map(({ size, pack, price, inStock }) => (
                <div
                  key={`${size}-${pack}`}
                  className="flex items-baseline justify-between gap-4 px-4 py-2.5"
                >
                  <dt className="text-muted-foreground">{`${size} · ${pack}${inStock ? '' : ' (tükendi)'}`}</dt>
                  <dd className="shrink-0 font-medium tabular-nums">{formatPrice(price)}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="mt-9">
            <Accordion title="Açıklama" open>
              <p className="py-4 leading-6 text-muted-foreground">{product.description}</p>
            </Accordion>
            {details.length > 0 && (
              <Accordion title="Ürün Detayları">
                <dl className="grid gap-3">
                  {details.map(([name, value]) => (
                    <div key={name} className="flex items-start justify-between gap-4">
                      <dt className="text-muted-foreground">{name}</dt>
                      <dd className="text-right font-medium">{value}</dd>
                    </div>
                  ))}
                </dl>
              </Accordion>
            )}
            <Accordion title="Kargo ve İade">
              <div className="space-y-2 leading-relaxed text-muted-foreground">
                {shipping.details.map((text) => (
                  <p key={text}>{text}</p>
                ))}
                <p>
                  <A href="/kargo-iade" className="font-medium text-foreground underline underline-offset-4">
                    Kargo ve iade koşulları
                  </A>
                </p>
              </div>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  )
}

function PurchaseForm({ product, shippingSummary }: { product: Props['product']; shippingSummary: string }) {
  const { variants } = product
  const sizes = unique(variants.map(({ size }) => size))
  const packs = unique(variants.map(({ pack }) => pack))
  const [selection, setSelection] = useState<Selection>({ size: only(sizes), pack: only(packs) })
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [buttonVisible, setButtonVisible] = useState(true)
  const options = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  // Seçim adreste tutulur: /products/karisik?boyut=1-l&ambalaj=plastik
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const variant = variants.find(
      ({ size, pack }) => slugify(size) === params.get('boyut') && slugify(pack) === params.get('ambalaj'),
    )
    if (variant) setSelection({ size: variant.size, pack: variant.pack })
  }, [variants])

  useEffect(() => {
    if (!button.current) return
    const observer = new IntersectionObserver(([entry]) => setButtonVisible(entry?.isIntersecting ?? true))
    observer.observe(button.current)
    return () => observer.disconnect()
  }, [])

  const matches = ({ size, pack }: Variant, { size: wantedSize, pack: wantedPack }: Selection) =>
    (!wantedSize || size === wantedSize) && (!wantedPack || pack === wantedPack)
  const selected =
    selection.size && selection.pack ? variants.find((variant) => matches(variant, selection)) : undefined
  const inStock = selected ? selected.inStock : variants.some((variant) => variant.inStock)
  const price = selected
    ? formatPrice(selected.price)
    : formatPriceRange(variants.filter((v) => matches(v, selection)).map((v) => v.price))

  const isAvailable = (option: Option, value: string) =>
    variants.some((variant) => variant.inStock && matches(variant, { ...selection, [option]: value }))

  function select(option: Option, value: string) {
    let next: Selection = { ...selection, [option]: value }
    // Bu boyutta seçili ambalaj yoksa (veya tersi) diğer seçimi sıfırla.
    if (!variants.some((variant) => matches(variant, next))) {
      next = { size: only(sizes), pack: only(packs), [option]: value } as Selection
    }
    setSelection(next)
    setAdded(false)
    if (next.size && next.pack) {
      const params = new URLSearchParams({ boyut: slugify(next.size), ambalaj: slugify(next.pack) })
      history.replaceState(null, '', `?${params}`)
    }
  }

  function add() {
    if (!selected?.inStock) return
    const { size, pack } = selected
    updateCart((items) => addItem(items, { slug: product.slug, size, pack, quantity }))
    setAdded(true)
  }

  const groups = [
    { option: 'size' as const, label: 'Boyut', values: sizes },
    { option: 'pack' as const, label: 'Ambalaj', values: packs },
  ]

  return (
    <div className="mt-12 space-y-6">
      <div ref={options} className="scroll-mt-28 space-y-6 py-2">
        {groups.map(({ option, label, values }) => (
          <div key={option} className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <span id={`secenek-${option}`} className="font-medium">
                {label}
              </span>
              <span className="text-muted-foreground">{selection[option]}</span>
            </div>
            {/* biome-ignore lint/a11y/useSemanticElements: fieldset düzeni bozuyor */}
            <div
              role="group"
              aria-labelledby={`secenek-${option}`}
              className="flex flex-wrap gap-6 px-1 py-1"
            >
              {values.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selection[option] === value}
                  onClick={() => select(option, value)}
                  className={`h-12 min-w-18 rounded-lg border px-4 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                    selection[option] === value
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-input bg-background text-foreground hover:border-foreground'
                  } ${isAvailable(option, value) ? '' : 'opacity-40'}`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <span
          className={`inline-flex items-center gap-1.5 font-medium ${inStock ? 'text-primary' : 'text-destructive'}`}
        >
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
          {inStock ? 'Stokta' : 'Tükendi'}
        </span>
        {selected?.sku && <span className="text-muted-foreground">{`Ürün kodu: ${selected.sku}`}</span>}
      </div>

      {selected?.inStock && (
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">Adet</span>
          <QuantityPicker value={quantity} max={MAX_QUANTITY} onChange={setQuantity} />
        </div>
      )}

      <div className="space-y-4">
        <p className="text-2xl font-semibold tabular-nums tracking-tight">{price}</p>
        <button
          ref={button}
          type="button"
          disabled={!selected?.inStock}
          onClick={add}
          className={buttonClass('primary', 'lg', 'w-full')}
        >
          <Icon name="shopping-bag" className="mr-2 h-5 w-5" />
          {inStock ? (selected ? 'Sepete Ekle' : 'Seçenekleri belirleyin') : 'Tükendi'}
        </button>
        <p className="flex items-center justify-center gap-1.5 pt-2 text-xs text-muted-foreground">
          <Icon name="shield" strokeWidth={1.5} className="h-4 w-4" />
          Güvenli ödeme
        </p>
      </div>

      <p role="status" className={added ? 'text-center text-sm text-success' : 'sr-only'}>
        {added && (
          <>
            Sepete eklendi.{' '}
            <A href="/cart" className="font-medium underline-offset-4 hover:underline">
              Sepeti gör
            </A>
          </>
        )}
      </p>
      <p className="text-center text-xs text-muted-foreground">{shippingSummary}</p>

      <div
        inert={buttonVisible}
        className={`fixed inset-x-0 bottom-0 z-30 border-t bg-background transition-transform duration-300 md:hidden ${buttonVisible ? 'translate-y-full' : ''}`}
      >
        <div className="container-content flex items-center justify-between gap-4 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{product.title}</p>
            <p className="text-sm text-muted-foreground">{price}</p>
          </div>
          {added ? (
            <A href="/cart" className={buttonClass('primary', 'lg', 'shrink-0')}>
              Sepeti Gör
            </A>
          ) : (
            <button
              type="button"
              disabled={!inStock}
              onClick={() => (selected ? add() : options.current?.scrollIntoView())}
              className={buttonClass('primary', 'lg', 'shrink-0')}
            >
              <Icon name="shopping-bag" className="h-4 w-4" />
              {inStock ? 'Sepete Ekle' : 'Tükendi'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Gallery({ title, pictures }: { title: string; pictures: Picture[] }) {
  const [current, setCurrent] = useState(0)
  const strip = useRef<HTMLDivElement>(null)
  const zoom = useRef<HTMLDialogElement>(null)
  const many = pictures.length > 1

  const show = (index: number) =>
    strip.current?.scrollTo({ left: index * strip.current.clientWidth, behavior: 'smooth' })

  const arrow = (side: 'left' | 'right', target: number) => (
    <button
      type="button"
      aria-label={side === 'left' ? 'Önceki fotoğraf' : 'Sonraki fotoğraf'}
      disabled={!pictures[target]}
      onClick={() => show(target)}
      className={`absolute top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background opacity-0 transition-opacity hover:bg-accent focus-visible:opacity-100 group-hover:opacity-100 disabled:hidden md:flex ${side === 'left' ? 'left-4' : 'right-4'}`}
    >
      <Icon name={`chevron-${side}`} className="h-4 w-4" />
    </button>
  )
  const zoomed = pictures[current]

  return (
    <div className="flex flex-col gap-4">
      <div className="group relative">
        <div
          ref={strip}
          onScroll={({ currentTarget: { scrollLeft, clientWidth } }) =>
            setCurrent(Math.round(scrollLeft / clientWidth))
          }
          className="scrollbar-hide flex aspect-[4/5] snap-x snap-mandatory overflow-x-auto rounded-lg bg-secondary"
        >
          {pictures.map((picture, index) => (
            <button
              key={picture.src}
              type="button"
              aria-label={`${title} — görünüm ${index + 1}, büyüt`}
              onClick={() => zoom.current?.showModal()}
              className="relative h-full w-full shrink-0 cursor-zoom-in snap-center focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:ring-inset"
            >
              <Img
                picture={picture}
                sizes="(max-width: 1024px) 100vw, 576px"
                eager={index === 0}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
        {many && arrow('left', current - 1)}
        {many && arrow('right', current + 1)}
        {many && (
          <div className="mt-4 flex justify-center gap-1.5 md:hidden">
            {pictures.map((picture, index) => (
              <button
                key={picture.src}
                type="button"
                aria-label={`${index + 1}. fotoğrafa git`}
                aria-current={index === current}
                onClick={() => show(index)}
                className={`h-2 w-2 rounded-full transition-colors ${index === current ? 'bg-foreground' : 'bg-border'}`}
              />
            ))}
          </div>
        )}
      </div>
      {many && (
        <div className="scrollbar-hide hidden gap-2 overflow-x-auto p-1 md:flex">
          {pictures.map((picture, index) => (
            <button
              key={picture.src}
              type="button"
              aria-label={`${title} — görünüm ${index + 1}`}
              aria-current={index === current}
              onClick={() => show(index)}
              className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-md after:absolute after:inset-0 after:rounded-md after:ring-inset focus-visible:outline-hidden focus-visible:after:ring-2 ${index === current ? 'after:ring-2 after:ring-foreground' : 'opacity-60 after:ring-ring hover:opacity-100'}`}
            >
              <Img picture={picture} sizes="80px" alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: <dialog> Esc ile kapanmayı kendisi sağlar */}
      <dialog
        ref={zoom}
        aria-label={title}
        onClick={(event) => event.currentTarget.close()}
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-foreground/90"
      >
        {zoomed && (
          <Img
            picture={zoomed}
            sizes="100vw"
            className="h-auto max-h-[92dvh] w-auto max-w-[94vw] cursor-zoom-out rounded-lg object-contain"
          />
        )}
        <CloseButton className="absolute top-2 right-2 bg-background opacity-100" />
      </dialog>
    </div>
  )
}

function Accordion({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group border-b border-border text-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <Icon
          name="chevron-down"
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-out group-open:rotate-180"
        />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  )
}
