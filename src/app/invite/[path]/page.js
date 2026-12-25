import { notFound } from 'next/navigation'
import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import { findInviteLink, LINK_STATE } from '@/lib/invite-link'
import InviteLanding from './InviteLanding'
import '@/app/invite/[path]/register.css'
import './invite.css'

// A personal invitation page: /invite/<path>.
//
// Every seat here is comped, so the page must reflect the live state of the
// link on each request — a cached "seats available" would keep taking
// registrations after the cap was reached.
export const dynamic = 'force-dynamic'

// Never indexed. The path is the credential: an invitation Sara forwards to a
// handful of Capitol Hill contacts must not turn up in a search for free
// PepMed tickets.
export const metadata = {
  title: 'Your Invitation | PepMed 2026',
  description: 'Complimentary registration for invited guests of PepMed 2026 — the Regenerative Health World Congress.',
  robots: { index: false, follow: false, nocache: true },
}

export default async function InvitePage({ params }) {
  const { path } = await params
  const { state, link } = await findInviteLink(path)

  // An unknown path is a 404, not an explanation. Anything else would confirm
  // to someone guessing paths which of their guesses exist.
  if (state === LINK_STATE.UNKNOWN || !link) notFound()

  const includes = [
    link.ticketAccess || 'Full conference access',
    'All keynotes, panels, and sessions',
    'Lunch and refreshments',
    'Conference materials, badge, and program',
    'Full access to exhibit hall',
    'Networking reception access',
  ]

  return (
    <>
      {/* Dark navbar: this page opens on a photograph, not on white like
          /register, so the transparent-over-hero treatment is the right one. */}
      <Navbar />

      {/* The Capitol, at the top, because of who this page is for: the people
          being invited work on the Hill, and the picture says that before a
          word of the copy does. Same photograph as the homepage break, so the
          invitation reads as part of the congress rather than a lookalike. */}
      <header className="il-hero">
        <div className="il-hero__bg" />
        <div className="il-hero__overlay" />
        <div className="il-hero__inner">
          <span className="il-hero__label">September 17–18, 2026 &middot; Washington, DC</span>
          {link.logo && <img className="il-hero__logo" src={link.logo} alt="" />}
          <h1 className="il-hero__title">{link.headline || "You're Invited"}</h1>
          <p className="il-hero__sub">PepMed 2026 &middot; Regenerative Health World Congress</p>
        </div>
      </header>

      <section className="rp-main">
        <div className="rp-main__inner">
          <div className="rp-main__content">
            <div className="rp-main__left">
              <div className="rp-main__includes">
                <span className="rp-main__label">Your Complimentary Pass</span>
                <p className="il-intro">
                  You have been invited to attend <strong>PepMed 2026 — the Regenerative
                  Health World Congress</strong> as our guest. There is no charge and no
                  ticket to buy{link.domains.length ? `; registration is limited to ${link.domainLabel} email addresses` : ''}.
                </p>
                <ul className="rp-main__list">
                  {includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rp-main__note">
                <span className="rp-main__label">Important</span>
                <p className="rp-main__note-text">
                  Passes on this invitation are limited and are issued in the order they are
                  claimed. Your confirmation and conference badge are sent to the email address
                  you register with, so please use the one you actually read. Questions?
                  Contact us at <a href="mailto:conference@pepmed.org"> conference@pepmed.org</a>.
                </p>
              </div>
            </div>

            <div className="rp-main__right">
              <InviteLanding initialState={state} link={link} />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
