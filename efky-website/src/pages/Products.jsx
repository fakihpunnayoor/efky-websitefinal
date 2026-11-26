import SiteNav from '../components/SiteNav'
import FlavorsSection from '../components/products/FlavorsSection'
import usePageChrome from '../lib/usePageChrome'

export default function Products() {
  usePageChrome('Products | EFKY')

  return (
    <div className="pp">
      <SiteNav />
      <main className="pp-main">
        <FlavorsSection />
      </main>
    </div>
  )
}
