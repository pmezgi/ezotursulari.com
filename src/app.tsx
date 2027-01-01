import { Layout } from './components/layout.tsx'
import type { AppProps, PageData } from './lib/types.ts'
import { CartPage } from './pages/cart.tsx'
import { HomePage } from './pages/home.tsx'
import { ListingPage } from './pages/listing.tsx'
import { ProductPage } from './pages/product.tsx'
import { NotFoundPage, SearchPage, TextPage } from './pages/simple.tsx'

export function App({ path, shell, page }: AppProps) {
  return (
    <Layout path={path} shell={shell}>
      <Page {...page} />
    </Layout>
  )
}

function Page(page: PageData) {
  switch (page.kind) {
    case 'home':
      return <HomePage {...page} />
    case 'listing':
      return <ListingPage {...page} />
    case 'product':
      return <ProductPage {...page} />
    case 'page':
      return <TextPage {...page} />
    case 'search':
      return <SearchPage {...page} />
    case 'cart':
      return <CartPage {...page} />
    case 'not-found':
      return <NotFoundPage {...page} />
  }
}
