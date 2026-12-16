import Link from 'next/link'
import './Contact.css'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import ContactForm from './ContactForm'

// The contact page, in the poster's language: the same navy ground, the same
// masthead, the same hairline rules, one display line at the top of the column.
// It replaces the first conference's contact page, which carried PepMed's name,
// its Washington dates and its mailbox.
//
// Two deliberate differences from the poster:
//
//  - The ground is the brand pattern, not the film. The film is the poster's
//    one gesture; repeating it on every route spends it, and it is 3.5 MB.
//  - There is no published email address. The conference does not have a
//    mailbox yet: the domain question is still open (healfromwithinalliance.org
//    sits in Sara's Namecheap, the .com in a friend's GoDaddy) and nothing has
//    been pointed anywhere. Rather than print an address that bounces, the form
//    is the only channel. CONFERENCE.contact.email in conference.js is the slot:
//    fill it in and the address renders itself beside the form.

export default function Contact() {
  const { email } = CONFERENCE.contact

  return (
    <section className="cn">
      <div className="cn__media" aria-hidden="true">
        <div className="cn__pattern" />
        <div className="cn__wash" />
      </div>

      <div className="cn__inner">
        <header className="cn__top">
          {/* Same proposed two-line wordmark as the poster, and the same
              caveat: not from the delivered kit, Elias has not signed it off. */}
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

        <div className="cn__body">
          <div className="cn__left">
            <h1 className="cn__title">Write to the organizers</h1>

            <div className="cn__notes">
              <p className="cn__note">
                Registration is not open yet. If you only want to hear when it does, join the
                announcement list instead and we will write first.
              </p>
              <p className="cn__note">
                Writing about speaking, sponsorship or the press? Say which in your first line and
                it reaches the right person sooner.
              </p>

              {email ? (
                <p className="cn__note">
                  Or write straight to{' '}
                  <a className="cn__mail" href={`mailto:${email}`}>
                    {email}
                  </a>
                  .
                </p>
              ) : null}

              <Link className="cn__back" href="/coming-soon#notify">
                Join the announcement list
              </Link>
            </div>
          </div>

          <div className="cn__right">
            <ContactForm />
          </div>
        </div>

        <footer className="cn__foot">
          <p className="cn__facts">{CONFERENCE.dateline}</p>
          <p className="cn__facts">{CONFERENCE.venue.join(', ')}</p>
        </footer>
      </div>
    </section>
  )
}
