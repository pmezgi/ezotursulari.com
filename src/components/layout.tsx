import { type ReactNode, useRef } from 'react'
import { useCart } from '../lib/cart.ts'
import type { Link, Shell } from '../lib/types.ts'
import { url } from '../lib/url.ts'
import { Icon } from './icon.tsx'
import { A, Sheet } from './ui.tsx'

export const ANNOUNCEMENT_KEY = 'ezo-duyuru'

export function Layout({ path, shell, children }: { path: string; shell: Shell; children: ReactNode }) {
  return (
    <>
      <a
        href="#icerik"
        className="sr-only z-50 rounded-md bg-background px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        İçeriğe geç
      </a>
      {shell.announcement && <Announcement announcement={shell.announcement} />}
      <Header path={path} shell={shell} />
      <div className="flex min-h-[calc(100dvh-var(--chrome-offset))] flex-col">
        <main id="icerik" className="flex-1">
          {children}
        </main>
        <Footer shell={shell} />
      </div>
    </>
  )
}

function Announcement({ announcement }: { announcement: NonNullable<Shell['announcement']> }) {
  const { text, linkText, linkUrl } = announcement
  return (
    <section
      data-announcement-bar=""
      aria-label="Mağaza duyurusu"
      className="relative flex h-[var(--announcement-bar-height)] items-center justify-center border-b border-border bg-foreground px-10 text-center text-sm text-background"
    >
      <p className="min-w-0 truncate">
        {text}
        {linkText && linkUrl && (
          <>
            <span aria-hidden="true"> · </span>
            <A href={linkUrl} className="underline underline-offset-2 hover:no-underline">
              {linkText}
            </A>
          </>
        )}
      </p>
      <button
        type="button"
        aria-label="Duyuruyu kapat"
        onClick={() => {
          document.documentElement.dataset.announcementDismissed = ''
          try {
            localStorage.setItem(ANNOUNCEMENT_KEY, text)
          } catch {
            // Saklanamazsa duyuru sonraki sayfada yeniden görünür.
          }
        }}
        className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-background/80 transition-colors hover:bg-background/10 hover:text-background"
      >
        <Icon name="x" className="h-4 w-4" />
      </button>
    </section>
  )
}

function Logo() {
  return (
    <A href="/" aria-label="Ana sayfa" className="flex shrink-0 items-center">
      <img src={url('/logo.svg')} alt="Ezo Turşuları" width={208} height={44} className="h-9 w-auto" />
    </A>
  )
}

function SearchForm() {
  return (
    <search>
      <form action={url('/search')} className="group relative w-full max-w-md">
        <label className="relative block">
          <span className="sr-only">Ürün ara</span>
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
            <Icon
              name="search"
              className="h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-foreground"
            />
          </span>
          <input
            type="text"
            name="query"
            placeholder="Ürün ara..."
            autoComplete="off"
            required
            className="h-11 w-full rounded-lg border border-transparent bg-secondary py-2 pr-4 pl-12 text-base text-foreground transition-all placeholder:text-muted-foreground hover:border-border hover:bg-secondary/80 focus:border-ring focus:bg-background focus:outline-hidden focus:ring-1 focus:ring-ring"
          />
        </label>
      </form>
    </search>
  )
}

function Header({ path, shell }: { path: string; shell: Shell }) {
  const menu = useRef<HTMLDialogElement>(null)
  const count = useCart().reduce((sum, item) => sum + item.quantity, 0)
  const links: Link[] = [{ title: 'Tümü', href: '/products' }, ...shell.categories]
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="container-content">
        <div className="grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div className="col-start-1 flex min-w-0 items-center justify-self-start">
            <Logo />
          </div>
          <nav aria-label="Ana menü" className="col-start-2 hidden justify-self-center lg:block">
            <ul className="flex items-baseline gap-7">
              {links.map(({ title, href }) => (
                <li key={href}>
                  <A
                    href={href}
                    aria-current={path === href ? 'page' : undefined}
                    className="inline-flex border-b-2 border-transparent py-1 text-base font-medium text-muted-foreground hover:text-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground"
                  >
                    {title}
                  </A>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-start-3 flex items-center gap-1 justify-self-end">
            <div className="hidden md:block md:w-44 lg:w-52 xl:w-64">
              <SearchForm />
            </div>
            <A
              href="/cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-md transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <Icon name="shopping-bag" className="h-6 w-6" />
              {count > 0 && (
                <span
                  key={count}
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 animate-cart-badge-pop items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-medium text-background"
                >
                  {count}
                </span>
              )}
              <span className="sr-only">{`sepette ${count} ürün, sepeti görüntüle`}</span>
            </A>
            <button
              type="button"
              aria-label="Menüyü aç"
              aria-haspopup="dialog"
              onClick={() => menu.current?.showModal()}
              className="flex h-10 w-10 items-center justify-center rounded-md transition-colors hover:bg-accent lg:hidden"
            >
              <Icon name="menu" className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
      <Sheet ref={menu} label="Gezinme menüsü" header={<Logo />} className="w-full sm:max-w-sm">
        <nav aria-label="Mobil menü" className="p-4">
          <ul className="divide-y divide-border">
            {links.map(({ title, href }) => (
              <li key={href} className="py-3">
                <A
                  href={href}
                  aria-current={path === href ? 'page' : undefined}
                  className="block text-base font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground"
                >
                  {title}
                </A>
              </li>
            ))}
            <li className="py-3">
              <SearchForm />
            </li>
          </ul>
        </nav>
      </Sheet>
    </header>
  )
}

const HELP: Link[] = [
  { title: 'Sıkça Sorulan Sorular', href: '/#sss' },
  { title: 'Kargo & İade', href: '/kargo-iade' },
  { title: 'İletişim', href: '/iletisim' },
]
const COMPANY: Link[] = [
  { title: 'Hakkımızda', href: '/hakkimizda' },
  { title: 'Gizlilik Politikası', href: '/gizlilik' },
  { title: 'Kullanım Koşulları', href: '/kullanim-kosullari' },
  { title: 'Mesafeli Satış', href: '/mesafeli-satis' },
  { title: 'Ön Bilgilendirme', href: '/on-bilgilendirme' },
  { title: 'Çerez Politikası', href: '/cerez-politikasi' },
]

function FooterLinks({ title, links, className }: { title: string; links: Link[]; className: string }) {
  return (
    <nav aria-label={title} className={className}>
      <h3 className="mb-4 text-eyebrow uppercase text-inverse-muted">{title}</h3>
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <A href={link.href} className="text-sm text-inverse-subtle transition-colors hover:text-inverse">
              {link.title}
            </A>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function Footer({ shell }: { shell: Shell }) {
  const { email, city, instagram } = shell.contact
  return (
    <footer className="bg-foreground text-background">
      <div className="container-content pt-14 pb-24 sm:pb-14 lg:py-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-12 lg:gap-12">
          <div className="col-span-2 md:col-span-4">
            <A href="/" className="mb-4 inline-block">
              <img
                src={url('/logo-dark.svg')}
                alt={shell.name}
                width={208}
                height={44}
                className="h-7 w-auto"
              />
            </A>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-inverse-subtle">{shell.tagline}</p>
            <ul className="mt-6 space-y-2 text-sm text-inverse-subtle">
              <li className="flex items-center gap-2">
                <Icon name="map-pin" className="h-4 w-4 shrink-0 text-inverse-muted" />
                {city}
              </li>
              <li className="flex items-center gap-2">
                <Icon name="mail" className="h-4 w-4 shrink-0 text-inverse-muted" />
                <a href={`mailto:${email}`} className="transition-colors hover:text-inverse">
                  {email}
                </a>
              </li>
            </ul>
            <a
              href={`https://instagram.com/${instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram: @${instagram}`}
              className="mt-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-inverse/10 text-inverse-subtle transition-colors hover:bg-inverse/20 hover:text-inverse"
            >
              <Icon name="instagram" className="h-5 w-5" />
            </a>
          </div>
          <FooterLinks
            title="Alışveriş"
            links={[{ title: 'Tüm Turşular', href: '/products' }, ...shell.categories]}
            className="md:col-span-2"
          />
          <FooterLinks title="Yardım" links={HELP} className="md:col-span-3" />
          <FooterLinks title="Kurumsal" links={COMPANY} className="md:col-span-3" />
        </div>
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-footer pt-8 text-xs text-inverse-muted sm:flex-row">
          <p>{`© ${shell.year} ${shell.name}. Tüm hakları saklıdır.`}</p>
          <p className="flex items-center gap-2">
            <Icon name="shield-check" className="h-4 w-4 shrink-0" />
            {shell.paymentNote}
          </p>
        </div>
      </div>
    </footer>
  )
}
