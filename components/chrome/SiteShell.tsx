import { SmoothScroll } from './SmoothScroll'
import { Header } from './Header'
import { Footer } from './Footer'
import { CartDrawer } from './CartDrawer'
import { CustomCursor } from './CustomCursor'
import { ScrollProgress } from './ScrollProgress'
import { Loader } from './Loader'

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <Loader />
      <ScrollProgress />
      <CustomCursor />
      <Header />
      <CartDrawer />
      <main id="main">{children}</main>
      <Footer />
    </SmoothScroll>
  )
}
