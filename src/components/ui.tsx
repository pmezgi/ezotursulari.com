import { type ComponentProps, type ReactNode, type Ref, useEffect, useRef, useState } from 'react'
import { formatPriceRange } from '../lib/format.ts'
import type { Card, Picture } from '../lib/types.ts'
import { url } from '../lib/url.ts'
import { Icon } from './icon.tsx'

const BUTTON =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-button font-medium transition-all duration-200 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none'
const VARIANTS = {
  primary:
    'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none',
  outline: 'border border-input bg-background shadow-xs hover:bg-accent hover:text-accent-foreground',
}
const SIZES = { sm: 'h-9 px-3 text-sm', md: 'h-10 px-4 py-2 text-sm', lg: 'h-14 px-8 text-base' }

export const buttonClass = (
  variant: keyof typeof VARIANTS = 'primary',
  size: keyof typeof SIZES = 'md',
  extra = '',
) => `${BUTTON} ${VARIANTS[variant]} ${SIZES[size]} ${extra}`

/** Site içi bağlantı. */
export function A({ href, ...props }: ComponentProps<'a'> & { href: string }) {
  return <a href={url(href)} {...props} />
}

export function Img({
  picture,
  sizes,
  eager = false,
  className,
  alt = picture.alt,
}: {
  picture: Picture
  sizes: string
  eager?: boolean
  className?: string
  alt?: string
}) {
  return (
    <img
      sizes={sizes}
      srcSet={picture.srcSet}
      src={picture.src}
      width={picture.width}
      height={picture.height}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={className}
    />
  )
}

export function Breadcrumb({
  items,
  className = '',
}: {
  items: { title: string; href?: string }[]
  className?: string
}) {
  return (
    <nav aria-label="Sayfa yolu" className={`text-sm ${className}`}>
      <ol className="flex items-center gap-1.5 text-muted-foreground">
        {items.map(({ title, href }, index) => (
          <li key={title} className="flex items-center gap-1.5">
            {index > 0 && <Icon name="chevron-right" className="h-3.5 w-3.5" />}
            {href ? (
              <A href={href} className="text-muted-foreground transition-colors hover:text-foreground">
                {title}
              </A>
            ) : (
              <span className="font-medium text-foreground" aria-current="page">
                {title}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function ProductGrid({
  cards,
  columns,
  eager = 0,
}: {
  cards: Card[]
  columns: 3 | 4
  eager?: number
}) {
  const sizes =
    columns === 4
      ? '(max-width: 1024px) calc((100vw - 3rem) / 2), 286px'
      : '(max-width: 1024px) calc((100vw - 3rem) / 2), 390px'
  return (
    <div
      className={`grid w-full grid-cols-2 gap-4 lg:gap-6 ${columns === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}
    >
      {cards.map((card, index) => (
        <article key={card.slug} className="group relative">
          <div className="relative mb-4 aspect-[3/4] overflow-hidden rounded-card bg-secondary">
            <Img
              picture={card.picture}
              sizes={sizes}
              eager={index < eager}
              className="absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out md:group-hover:scale-105"
            />
          </div>
          <div className="space-y-1.5">
            <p className="text-eyebrow uppercase text-muted-foreground">{card.categoryTitle}</p>
            <h3
              className="truncate font-medium leading-snug text-foreground/80 transition-colors duration-200 md:group-hover:text-foreground"
              title={card.title}
            >
              <A href={`/products/${card.slug}`} className="after:absolute after:inset-0">
                {card.title}
              </A>
            </h3>
            <p className="pt-0.5 font-semibold tabular-nums">{formatPriceRange(card.prices)}</p>
          </div>
        </article>
      ))}
    </div>
  )
}

/** Soldan açılan panel (mobil menü ve filtreler). */
export function Sheet({
  ref,
  label,
  header,
  className,
  children,
}: {
  ref: Ref<HTMLDialogElement>
  label: string
  header: ReactNode
  className: string
  children: ReactNode
}) {
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: <dialog> Esc ile kapanmayı kendisi sağlar
    <dialog
      ref={ref}
      aria-label={label}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      className={`fixed inset-y-0 left-0 m-0 h-full max-h-none max-w-none -translate-x-full flex-col border-r bg-background p-0 text-foreground shadow-lg transition-transform duration-300 backdrop:bg-foreground/40 open:flex open:translate-x-0 starting:open:-translate-x-full ${className}`}
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-4">
        {header}
        <CloseButton />
      </div>
      <div className="flex-1 overflow-y-auto">{children}</div>
    </dialog>
  )
}

export function CloseButton({ className = '' }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={(event) => event.currentTarget.closest('dialog')?.close()}
      className={`rounded-md p-2 opacity-70 transition-opacity hover:bg-accent hover:opacity-100 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <Icon name="x" className="h-5 w-5" />
      <span className="sr-only">Kapat</span>
    </button>
  )
}

type MenuOption = { id: string; label: string }

/** Tek veya çok seçimli açılır menü. */
export function Dropdown({
  label,
  heading,
  options,
  selected,
  multiple = false,
  onSelect,
  align = 'left',
  className = '',
}: {
  label: ReactNode
  heading?: string
  options: MenuOption[]
  selected: string[]
  multiple?: boolean
  onSelect: (id: string) => void
  align?: 'left' | 'right'
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    root.current?.querySelector<HTMLElement>('[role^=menuitem]')?.focus()
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const hide = () => {
    setOpen(false)
    trigger.current?.focus()
  }

  return (
    <div ref={root} className={`relative shrink-0 ${className}`}>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={buttonClass('outline', 'sm')}
      >
        {label}
      </button>
      {open && (
        <div
          role="menu"
          tabIndex={-1}
          aria-label={heading}
          onKeyDown={(event) => {
            if (event.key === 'Escape') return hide()
            if (event.key === 'Tab') return setOpen(false)
            const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
            if (!step) return
            event.preventDefault()
            const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role^=menuitem]')]
            const index = items.indexOf(document.activeElement as HTMLElement)
            items[(index + step + items.length) % items.length]?.focus()
          }}
          className={`absolute top-full z-50 mt-1 w-52 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          {heading && (
            <div className="-mx-1 mb-1 border-b border-muted px-3 py-1.5 text-sm font-semibold">
              {heading}
            </div>
          )}
          {options.map(({ id, label: text }) => {
            const checked = selected.includes(id)
            return (
              // biome-ignore lint/a11y/useAriaPropsSupportedByRole: rol aşağıda dinamik olarak veriliyor
              <button
                key={id}
                type="button"
                role={multiple ? 'menuitemcheckbox' : 'menuitemradio'}
                aria-checked={checked}
                onClick={() => {
                  onSelect(id)
                  if (!multiple) hide()
                }}
                className="relative flex w-full items-center rounded-sm py-1.5 pr-2 pl-8 text-left text-sm outline-hidden transition-colors hover:bg-accent focus:bg-accent"
              >
                {checked && (
                  <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                    {multiple ? (
                      <Icon name="check" className="h-4 w-4" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-current" />
                    )}
                  </span>
                )}
                {text}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function QuantityPicker({
  value,
  max,
  onChange,
  size = 'md',
}: {
  value: number
  max: number
  onChange: (value: number) => void
  size?: 'sm' | 'md'
}) {
  const box = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'
  const button = `flex ${box} items-center justify-center text-foreground transition-colors hover:bg-accent disabled:opacity-40`
  return (
    <div className="inline-flex items-center rounded-button border border-border">
      <button
        type="button"
        aria-label="Adeti azalt"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        <Icon name="minus" className="h-4 w-4" />
      </button>
      <span
        aria-live="polite"
        className={`w-10 text-center font-medium tabular-nums ${size === 'sm' ? 'text-sm' : 'text-base'}`}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="Adeti artır"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <Icon name="plus" className="h-4 w-4" />
      </button>
    </div>
  )
}
