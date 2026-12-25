import Link from 'next/link'
import '@/components/Contact/Contact.css'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import LegalLinks from './LegalLinks'

// The frame around every page that is not the poster: contact, sponsorship,
// the two legal pages and the 404. Navy ground, the wordmark as the way back,
// the dates and the legal links at the foot. The styles are the contact
// page's (.cn), where this layout was first drawn.
export default function PageShell({ children }) {
  return (
    <section className="cn">
      <div className="cn__media" aria-hidden="true">
        <div className="cn__pattern" />
        <div className="cn__wash" />
      </div>

      <div className="cn__inner">
        <header className="cn__top">
          {/* Proposed two-line wordmark: not from the delivered kit, Elias has
              not signed it off. */}
          <Link className="cn__home" href="/coming-soon" aria-label="Heal From Within, back to the front page">
            <img
              className="cn__logo"
              src="/brand-proposed/hfw-austin-2027-words-2line-reversed.svg"
              alt="Heal From Within"
              width="2211"
              height="646"
            />
          </Link>

          <nav className="cn__nav">
            <Link className="cn__navlink" href="/coming-soon">
              Back
            </Link>
          </nav>
        </header>

        {children}

        <footer className="cn__foot">
          <p className="cn__facts">{CONFERENCE.dateline}</p>
          <p className="cn__facts">{CONFERENCE.venue.join(', ')}</p>
          <LegalLinks className="cn__legal" linkClassName="cn__legallink" />
        </footer>
      </div>
    </section>
  )
}
