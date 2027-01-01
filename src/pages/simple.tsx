import { Icon } from '../components/icon.tsx'
import { A, buttonClass, ProductGrid } from '../components/ui.tsx'
import { useIsClient } from '../lib/cart.ts'
import { searchCards } from '../lib/catalog.ts'
import type { PageData } from '../lib/types.ts'

export function TextPage({ title, notice, lead, html }: Extract<PageData, { kind: 'page' }>) {
  return (
    <div className="container-prose py-8 pb-16">
      <h1 className="mb-4 text-balance text-h1">{title}</h1>
      {notice && <p className="mb-2 text-sm text-muted-foreground italic">{notice}</p>}
      {lead && <p className="mb-8 text-pretty text-lead text-muted-foreground">{lead}</p>}
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: içerik content/pages klasöründen gelir */}
      <div className="prose prose-neutral max-w-none" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}

export function SearchPage({ cards }: Extract<PageData, { kind: 'search' }>) {
  const isClient = useIsClient()
  const query = isClient ? (new URLSearchParams(location.search).get('query') ?? '').trim() : ''
  const results = searchCards(cards, query)
  return (
    <section className="container-content py-8">
      <div className="mb-8">
        <h1 className="text-balance text-h1">{query ? `"${query}" için sonuçlar` : 'Ürün ara'}</h1>
        {query && <p className="mt-1 text-sm text-muted-foreground">{`${results.length} ürün bulundu`}</p>}
      </div>
      {results.length > 0 ? (
        <ProductGrid cards={results} columns={3} />
      ) : (
        <A href="/products" className={buttonClass('primary', 'md')}>
          Tüm turşulara göz at
        </A>
      )}
    </section>
  )
}

export function NotFoundPage({ categories }: Extract<PageData, { kind: 'not-found' }>) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16">
      <div className="mx-auto max-w-md text-center">
        <span className="mb-4 inline-block rounded-full bg-muted px-3 py-1 text-sm font-medium text-muted-foreground">
          404
        </span>
        <h1 className="mb-2 text-balance text-h1">Sayfa Bulunamadı</h1>
        <p className="mb-8 text-muted-foreground">Aradığınız sayfa mevcut değil veya taşınmış olabilir.</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <A href="/" className={buttonClass()}>
            <Icon name="home" className="h-4 w-4" />
            Ana Sayfa
          </A>
          <A href="/products" className={buttonClass('outline')}>
            <Icon name="search" className="h-4 w-4" />
            Ürünlere Göz At
          </A>
        </div>
        <nav aria-label="Kategoriler" className="mt-10">
          <p className="mb-3 text-sm font-medium text-muted-foreground">Kategoriler</p>
          <ul className="flex flex-wrap justify-center gap-2">
            {categories.map(({ title, href }) => (
              <li key={href}>
                <A
                  href={href}
                  className="inline-block rounded-full border border-border px-3 py-1 text-sm hover:bg-accent"
                >
                  {title}
                </A>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}
