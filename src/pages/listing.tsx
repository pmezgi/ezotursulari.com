import { useRef, useState } from 'react'
import { Icon } from '../components/icon.tsx'
import { Breadcrumb, buttonClass, Dropdown, ProductGrid, Sheet } from '../components/ui.tsx'
import { Waves } from '../components/waves.tsx'
import { type Filters, filterCards, NO_FILTERS, PRICE_RANGES, SORTS, type SortId } from '../lib/catalog.ts'
import type { PageData } from '../lib/types.ts'

const chevron = <Icon name="chevron-down" className="ml-1.5 h-4 w-4 opacity-50" />

export function ListingPage({
  hero,
  title,
  crumb,
  description,
  cards,
  categories,
}: Extract<PageData, { kind: 'listing' }>) {
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const sheet = useRef<HTMLDialogElement>(null)
  const visible = filterCards(cards, filters)
  const active = filters.categories.length > 0 || filters.price !== null

  const toggleCategory = (slug: string) =>
    setFilters({
      ...filters,
      categories: filters.categories.includes(slug)
        ? filters.categories.filter((other) => other !== slug)
        : [...filters.categories, slug],
    })
  const togglePrice = (id: string) => setFilters({ ...filters, price: filters.price === id ? null : id })
  const reset = () => setFilters({ ...NO_FILTERS, sort: filters.sort })

  const breadcrumb = [{ title: 'Ana Sayfa', href: '/' }, { title: crumb }]
  const categoryOptions = categories.map(({ slug, title: label }) => ({ id: slug, label }))

  return (
    <>
      {hero ? (
        <section className="relative h-[340px] overflow-hidden border-b border-border">
          <Waves />
          <div className="container-content relative flex h-full flex-col justify-end pb-10">
            <Breadcrumb items={breadcrumb} className="mb-4" />
            <h1 className="text-balance text-h1">{title}</h1>
            <p className="mt-5 max-w-lg text-pretty text-lead text-muted-foreground">{description}</p>
          </div>
        </section>
      ) : (
        <div className="border-b border-border">
          <div className="container-content py-5">
            <Breadcrumb items={breadcrumb} className="mb-2" />
            <h1 className="text-balance text-h1">{title}</h1>
            <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p>
          </div>
        </div>
      )}

      <div className="sticky top-20 z-30 border-b border-border bg-background">
        <div className="container-content flex items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => sheet.current?.showModal()}
              className={buttonClass('outline', 'sm', 'md:hidden')}
            >
              <Icon name="sliders" className="mr-2 h-4 w-4" />
              Filtreler
            </button>
            {categories.length > 0 && (
              <Dropdown
                label={<>Kategori{chevron}</>}
                heading="Kategori"
                multiple
                options={categoryOptions}
                selected={filters.categories}
                onSelect={toggleCategory}
                className="hidden md:block"
              />
            )}
            <Dropdown
              label={<>Fiyat{chevron}</>}
              heading="Fiyat Aralığı"
              options={[...PRICE_RANGES]}
              selected={filters.price ? [filters.price] : []}
              onSelect={togglePrice}
              className="hidden md:block"
            />
            {active && (
              <button
                type="button"
                onClick={reset}
                className="px-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Temizle
              </button>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span aria-live="polite" className="hidden text-sm text-muted-foreground sm:block">
              {`${visible.length} ürün`}
            </span>
            <Dropdown
              label={<>Sırala{chevron}</>}
              options={[...SORTS]}
              selected={[filters.sort]}
              onSelect={(id) => setFilters({ ...filters, sort: id as SortId })}
              align="right"
            />
          </div>
        </div>
      </div>

      <div className="container-content py-8">
        {visible.length > 0 ? (
          <ProductGrid cards={visible} columns={3} eager={2} />
        ) : (
          <div className="py-16 text-center">
            <p className="text-muted-foreground">Bu filtrelere uygun ürün bulunamadı.</p>
            <button type="button" onClick={reset} className={buttonClass('primary', 'md', 'mt-6')}>
              Filtreleri temizle
            </button>
          </div>
        )}
      </div>

      <Sheet
        ref={sheet}
        label="Filtreler"
        header={<h2 className="text-lg font-semibold">Filtreler</h2>}
        className="w-[280px]"
      >
        <div className="divide-y divide-border">
          {categories.length > 0 && (
            <FilterGroup
              title="Kategori"
              options={categoryOptions}
              selected={filters.categories}
              onSelect={toggleCategory}
            />
          )}
          <FilterGroup
            title="Fiyat"
            round
            options={[...PRICE_RANGES]}
            selected={filters.price ? [filters.price] : []}
            onSelect={togglePrice}
          />
        </div>
      </Sheet>
    </>
  )
}

function FilterGroup({
  title,
  options,
  selected,
  onSelect,
  round = false,
}: {
  title: string
  options: { id: string; label: string }[]
  selected: string[]
  onSelect: (id: string) => void
  round?: boolean
}) {
  return (
    <div className="px-4 py-6">
      <h3 className="mb-4 text-sm font-medium uppercase tracking-wide text-muted-foreground">{title}</h3>
      <div className="space-y-3">
        {options.map(({ id, label }) => {
          const checked = selected.includes(id)
          return (
            <button
              key={id}
              type="button"
              aria-pressed={checked}
              onClick={() => onSelect(id)}
              className="flex w-full items-center gap-3 text-left"
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center border transition-colors ${round ? 'rounded-full' : 'rounded'} ${checked ? 'border-foreground bg-foreground text-background' : 'border-border'}`}
              >
                {checked && <Icon name="check" className="h-3 w-3" />}
              </span>
              <span className="text-sm">{label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
