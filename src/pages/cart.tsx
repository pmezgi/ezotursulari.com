import { WhatsAppIcon } from '../components/icon.tsx'
import { A, buttonClass, Img, QuantityPicker } from '../components/ui.tsx'
import {
  cartTotal,
  MAX_QUANTITY,
  removeItem,
  resolveCart,
  setQuantity,
  updateCart,
  useCart,
  useIsClient,
  whatsappLink,
} from '../lib/cart.ts'
import { formatPrice } from '../lib/format.ts'
import type { PageData } from '../lib/types.ts'

export function CartPage({ products, whatsapp, cartNote }: Extract<PageData, { kind: 'cart' }>) {
  const items = useCart()
  const isClient = useIsClient()
  const lines = resolveCart(items, products)
  const unavailable = items.length - lines.length

  return (
    <section className="container-content py-8">
      <h1 className="mt-8 text-balance text-h1">Sepetim</h1>
      <noscript>
        <p className="mt-6 text-sm text-muted-foreground">
          Sepeti kullanmak için tarayıcınızda JavaScript açık olmalı.
        </p>
      </noscript>

      {unavailable > 0 && (
        <p role="status" className="mt-8 rounded-md border bg-muted px-4 py-3 text-sm">
          {`Sepetinizdeki ${unavailable} seçenek artık satışta değil ve siparişe eklenmeyecek. `}
          <button
            type="button"
            className="font-medium underline underline-offset-4"
            onClick={() =>
              updateCart((current) => current.filter((item) => resolveCart([item], products).length > 0))
            }
          >
            Sepetten çıkar
          </button>
        </p>
      )}

      {isClient && lines.length === 0 && (
        <>
          <p className="my-12 text-sm text-muted-foreground">
            Görünüşe göre sepetinize henüz bir şey eklemediniz.
          </p>
          <A href="/products" className={buttonClass('primary', 'md', 'sm:px-16')}>
            Alışverişe Başla
          </A>
        </>
      )}

      {lines.length > 0 && (
        <>
          <ul className="mt-12 divide-y divide-border border-y border-border">
            {lines.map((line) => (
              <li key={`${line.slug}-${line.size}-${line.pack}`} className="flex py-4">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-md border bg-muted sm:h-32 sm:w-32">
                  <Img
                    picture={line.product.picture}
                    sizes="128px"
                    alt=""
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 px-4 py-2">
                  <div className="flex justify-between gap-4">
                    <div>
                      <h2 className="font-medium">
                        <A href={`/products/${line.slug}`}>{line.product.title}</A>
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">{line.product.categoryTitle}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{`Seçenek: ${line.size} / ${line.pack}`}</p>
                    </div>
                    <p className="text-right font-semibold tabular-nums">{formatPrice(line.total)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <QuantityPicker
                      size="sm"
                      value={line.quantity}
                      max={MAX_QUANTITY}
                      onChange={(quantity) => updateCart((current) => setQuantity(current, line, quantity))}
                    />
                    <button
                      type="button"
                      aria-label={`${line.product.title} ürününü sepetten kaldır`}
                      onClick={() => updateCart((current) => removeItem(current, line))}
                      className="text-sm text-muted-foreground hover:text-foreground"
                    >
                      Kaldır
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-12 flex items-center justify-between gap-2 rounded-md border bg-muted px-4 py-4">
            <div>
              <p className="font-semibold">Toplam Tutarınız</p>
              <p className="mt-1 text-sm text-muted-foreground">{cartNote}</p>
            </div>
            <p className="font-medium tabular-nums">{formatPrice(cartTotal(lines))}</p>
          </div>

          <div className="mt-10 text-center">
            <a
              href={whatsappLink(lines, whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass('primary', 'lg', 'w-full sm:w-auto')}
            >
              <WhatsAppIcon className="h-5 w-5" />
              WhatsApp ile Devam Et
            </a>
            <p className="mt-4 text-sm text-muted-foreground">
              Sipariş mesajınız hazır olarak açılır; kontrol edip göndermeniz yeterli.
            </p>
            <button
              type="button"
              onClick={() => updateCart(() => [])}
              className="mt-4 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Sepeti boşalt
            </button>
          </div>
        </>
      )}
    </section>
  )
}
