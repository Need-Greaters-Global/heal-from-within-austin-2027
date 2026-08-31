import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import ExhibitCheckout from '@/app/sponsors/ExhibitCheckout'
import '@/app/sponsors/sponsors.css'

// A direct address for the exhibit-booth purchase, for Sara to send to a buyer
// who wants to pay by card (her Aug 31 2026 text: "the link for someone to pay
// for an exhibit booth with a cc").
//
// The checkout itself lives on /sponsors, but that page 307s to the homepage —
// sponsorship came off the public site on the client's Aug 4 request (see the
// redirect in next.config.mjs), which left the exhibit checkout shipped but
// unreachable. This page renders that same section on its own, so the buyer
// gets the payment form and nothing else, and the sponsorship prospectus stays
// off the public site.
export const metadata = {
  title: 'Exhibit Booth | PepMed 2026',
  description:
    'Purchase an exhibit booth at PepMed 2026 — the Regenerative Health World Congress. Includes exhibit space and two attendee passes.',
  // Unlisted, like /invite: it is a link Sara hands to a specific buyer, not a
  // page the site advertises while sponsorship is off the public menu.
  robots: { index: false, follow: false, nocache: true },
}

export default function ExhibitPage() {
  return (
    <>
      <Navbar dark={false} />
      <div className="sp-hero">
        <div className="sp-hero__inner">
          <h1 className="sp-hero__title">EXHIBIT BOOTH</h1>
          <p className="sp-hero__subtitle">
            Exhibit space at PepMed 2026, plus two attendee passes. Purchase below by card —
            both passes are registered as part of checkout.
          </p>
        </div>
      </div>

      <ExhibitCheckout />

      <Footer />
    </>
  )
}
