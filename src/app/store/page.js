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
// Unlisted like /lounge: the app and the campaign emails link here, and it
// only makes sense to someone attending. Flip `robots` when Sara wants it
// public.
export const metadata = {
  title: 'Pop-Up Shop | PepMed 2026',
  description:
    'Order exclusive PEPMED merchandise online and collect it at the PepMed 2026 pop-up shop, September 17–18 in Washington, DC.',
  robots: { index: false, follow: false, nocache: true },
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
        </div>
      </div>

      <StoreFront />

      <Footer />
    </>
  )
}
