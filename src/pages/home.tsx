import { Icon, isIconName } from '../components/icon.tsx'
import { Jar } from '../components/jar.tsx'
import { A, buttonClass, Img, ProductGrid } from '../components/ui.tsx'
import type { PageData, Tone } from '../lib/types.ts'

const TONES: Record<Tone, { border: string; letter: string; arrow: string }> = {
  primary: {
    border: 'border-t-primary',
    letter: 'text-primary/10 md:group-hover:text-primary/20',
    arrow: 'text-primary',
  },
  destructive: {
    border: 'border-t-destructive',
    letter: 'text-destructive/10 md:group-hover:text-destructive/20',
    arrow: 'text-destructive',
  },
  bestseller: {
    border: 'border-t-bestseller',
    letter: 'text-bestseller/10 md:group-hover:text-bestseller/20',
    arrow: 'text-bestseller',
  },
  amber: {
    border: 'border-t-amber-500',
    letter: 'text-amber-500/10 md:group-hover:text-amber-500/20',
    arrow: 'text-amber-600',
  },
  muted: {
    border: 'border-t-muted-foreground',
    letter: 'text-foreground/10 md:group-hover:text-foreground/15',
    arrow: 'text-muted-foreground',
  },
}

export function HomePage({
  home,
  craftPicture,
  cards,
  categories,
  instagram,
}: Extract<PageData, { kind: 'home' }>) {
  const { hero, values, craft, why, faq, story } = home
  return (
    <>
      <section className="border-b border-border bg-background">
        <div className="container-content flex flex-col items-center py-12 text-center sm:py-14 lg:py-16">
          <div className="mb-6 flex justify-center">
            <Jar />
          </div>
          <h1 className="max-w-3xl text-balance text-display text-foreground">{hero.title}</h1>
          <p className="mt-5 max-w-prose text-pretty text-lead text-muted-foreground">{hero.text}</p>
          <A href="/products" className={buttonClass('primary', 'lg', 'mt-8')}>
            {hero.buttonText}
          </A>
        </div>
      </section>

      <section aria-label="Öne çıkan değerlerimiz" className="border-y border-border bg-muted py-5 sm:py-6">
        <ul className="container-content grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
          {values.map(({ icon, text }) => (
            <li key={text} className="flex items-center justify-center gap-3 text-center">
              {isIconName(icon) && (
                <Icon name={icon} strokeWidth={1.5} className="h-6 w-6 shrink-0 text-primary" />
              )}
              <span className="text-sm font-medium sm:text-base">{text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="py-section-lg">
        <div className="container-content">
          <h2 className="mb-10 text-balance text-h2">{home.productsTitle}</h2>
          <ProductGrid cards={cards} columns={4} />
        </div>
      </section>

      <section className="bg-muted py-section-lg">
        <div className="container-content">
          <h2 className="mb-10 text-balance text-h2">{home.categoriesTitle}</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-6">
            {categories.map(({ title, href, tone, description }) => (
              <li key={href}>
                <A
                  href={href}
                  className={`group relative flex min-h-[180px] flex-col overflow-hidden rounded-card border-t-2 bg-secondary p-5 transition-all duration-base ease-standard motion-reduce:transition-none md:hover:-translate-y-1 md:hover:shadow-elevated ${TONES[tone].border}`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-6 -right-2 select-none text-[5rem] font-semibold leading-none transition-colors duration-slow ease-standard ${TONES[tone].letter}`}
                  >
                    {title.slice(0, 1)}
                  </span>
                  <h3 className="relative text-h3 text-secondary-foreground">{title}</h3>
                  <p className="relative mt-1.5 line-clamp-2 text-pretty text-sm text-muted-foreground">
                    {description}
                  </p>
                  <div className="relative mt-auto pt-4">
                    <Icon
                      name="arrow-right"
                      className={`h-5 w-5 transition-transform duration-base ease-standard md:group-hover:translate-x-1 ${TONES[tone].arrow}`}
                    />
                  </div>
                </A>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto grid max-w-content lg:grid-cols-2">
        <div className="relative min-h-[320px] overflow-hidden bg-secondary lg:order-2 lg:min-h-[480px]">
          <Img
            picture={craftPicture}
            sizes="(max-width: 1024px) 100vw, 640px"
            className="absolute inset-0 h-full w-full object-contain p-10 sm:p-14 lg:p-16"
          />
        </div>
        <div className="flex flex-col justify-center px-4 py-section-md sm:px-6 lg:order-1 lg:px-12 lg:py-section-lg">
          <h2 className="text-balance text-h2">{craft.title}</h2>
          <p className="mt-5 text-pretty text-lead text-muted-foreground">{craft.text}</p>
          <div className="mt-8">
            <A href="/products" className={buttonClass('primary', 'lg')}>
              {craft.buttonText}
            </A>
          </div>
        </div>
      </section>

      <section className="bg-muted py-section-lg">
        <div className="container-content">
          <h2 className="mb-12 text-balance text-center text-h2">{why.title}</h2>
          <ul className="grid gap-10 sm:grid-cols-2 md:grid-cols-3">
            {why.items.map(({ title, text }) => (
              <li key={title} className="text-center">
                <h3 className="text-h3">{title}</h3>
                <p className="mt-3 text-pretty text-sm text-muted-foreground md:text-base">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-section-lg">
        <div className="container-content flex flex-col items-center gap-6 text-center">
          <Icon name="instagram" strokeWidth={1.5} className="h-9 w-9 text-primary" />
          <div>
            <h2 className="text-balance text-h2">{home.instagram.title}</h2>
            <p className="mx-auto mt-4 max-w-prose text-pretty text-lead text-muted-foreground">
              {home.instagram.text}
            </p>
          </div>
          <a
            href={`https://instagram.com/${instagram}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium text-inverse transition-opacity duration-base ease-standard hover:opacity-90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Icon name="instagram" className="h-5 w-5" />@{instagram}
          </a>
        </div>
      </section>

      <section id="sss" className="scroll-mt-24 bg-muted py-section-md">
        <div className="container-prose">
          <div className="mb-10 text-center">
            <p className="text-eyebrow uppercase text-muted-foreground">{faq.eyebrow}</p>
            <h2 className="mt-3 text-balance text-h2">{faq.title}</h2>
            <p className="mx-auto mt-4 max-w-prose text-pretty text-lead text-muted-foreground">{faq.text}</p>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {faq.items.map(({ question, answer }) => (
              <details key={question} className="group py-2">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-h3 [&::-webkit-details-marker]:hidden">
                  <span className="text-balance">{question}</span>
                  <Icon
                    name="chevron-down"
                    className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-base ease-standard group-open:rotate-180"
                  />
                </summary>
                <p className="text-pretty pb-4 text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-foreground py-section-lg text-inverse">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-balance text-h2">{story.title}</h2>
          <div className="mt-5 space-y-5 text-pretty text-lead text-inverse-subtle">
            {story.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
