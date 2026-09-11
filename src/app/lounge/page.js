import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import LoungeBooking from './LoungeBooking'
import { LOUNGE_PRESENTER } from '@/lib/lounge'
import './lounge.css'

// Wellness Lounge appointment booking — the complimentary on-site clinic at
// the congress, run by Agentis Longevity and branded Arete (Lana Brindley,
// Sep 10 2026: "We are branding this Arete"). Sara promised the Agentis/DH Events thread
// an online sign-up on Aug 26 2026 ("I'll get my developer on this today");
// the schedule and services are theirs, see src/lib/lounge.js.
//
// Unlisted, like /exhibit and /invite: Devon's team sends the link to the
// attendee list themselves, and the conference app links here too. It is not
// a page the public site advertises, and it holds a free clinic slot, so it
// stays out of search.
export const metadata = {
  title: 'Wellness Lounge | PepMed 2026',
  description:
    'Book a complimentary Wellness IV or Longevity Quotient appointment at the Wellness Lounge presented by Arete at PepMed 2026, September 17–18 in Washington, DC.',
  robots: { index: false, follow: false, nocache: true },
}

export default function LoungePage() {
  return (
    <>
      <Navbar dark={false} />
      <div className="wl-hero">
        <div className="wl-hero__inner">
          <div className="wl-hero__presenter">
            <span className="wl-hero__label">
              {LOUNGE_PRESENTER.logo ? 'Presented by' : `Presented by ${LOUNGE_PRESENTER.name}`}
            </span>
            {LOUNGE_PRESENTER.logo && (
              <img
                className="wl-hero__logo"
                src={LOUNGE_PRESENTER.logo}
                alt={LOUNGE_PRESENTER.name}
                width={LOUNGE_PRESENTER.logoWidth}
                height={LOUNGE_PRESENTER.logoHeight}
              />
            )}
          </div>
          <h1 className="wl-hero__title">WELLNESS LOUNGE</h1>
          <p className="wl-hero__subtitle">
            A complimentary on-site clinic for PepMed 2026 attendees. Reserve a 30-minute
            appointment for a Wellness IV or your Longevity Quotient on either day of the congress.
          </p>
        </div>
      </div>

      <LoungeBooking />

      <Footer />
    </>
  )
}
