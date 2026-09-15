import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import StoreFront from './StoreFront'
import './store.css'

// The pop-up shop — PEPMED merchandise ordered online and collected at the
// shop during the congress. Kendall Lach (DH Events) proposed the flow on Sep
// 7 2026: buy in the app or on the site, show the order confirmation at the
// shop, walk away with the apparel. Sara (Sep 9): "we'll need to setup the
// ability for people to purchase these through the conference site."
// Catalog, prices and stock live in src/lib/merch.js.
//
// Was unlisted like /lounge until Sep 15 2026, when Sara asked where the shop
// is and the user made it public: it is in the navbar and the sitemap now.
export const metadata = {
  title: 'Pop-Up Shop',
  description:
    'Order exclusive PEPMED merchandise online and collect it at the PepMed 2026 pop-up shop, September 17–18 in Washington, DC.',
}

export default function StorePage() {
  return (
    <>
      <Navbar dark={false} />
      <div className="sh-hero">
        <div className="sh-hero__inner">
          <span className="sh-hero__label">PepMed 2026 · Pop-Up Shop</span>
          <h1 className="sh-hero__title">THE SHOP</h1>
          <p className="sh-hero__subtitle">
            Exclusive PEPMED merchandise, in limited runs. Order here, then show your pickup
            code at the shop during the congress to collect.
          </p>
          {/* Sep 12 2026 (Sara, "AAPM App Apparel Storefront" thread): "can we
              add a line in the site that says proceeds support American
              Academy of peptide medicine and our mission to establish safe,
              regulated access to peptide therapies." */}
          <p className="sh-hero__proceeds">
            Proceeds support the American Academy of Peptide Medicine and our mission to
            establish safe, regulated access to peptide therapies.
          </p>
        </div>
      </div>

      <StoreFront />

      <Footer />
    </>
  )
}
