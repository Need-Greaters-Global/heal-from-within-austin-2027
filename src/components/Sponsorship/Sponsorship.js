import Link from 'next/link'
import '@/components/Contact/Contact.css'
import './Sponsorship.css'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import ContactForm from '@/components/Contact/ContactForm'
import { SPONSORSHIP } from './sponsorship-data'

// The sponsorship page. Built on the contact page's layout and styles (.cn),
// because it is the same thing with a subject: a few words on the left, a form
// to the organizers on the right. Only the expo hall details are its own.
export default function Sponsorship() {
  const { title, intro, details } = SPONSORSHIP

  return (
    <section className="cn">
      <div className="cn__media" aria-hidden="true">
        <div className="cn__pattern" />
        <div className="cn__wash" />
      </div>

      <div className="cn__inner">
        <header className="cn__top">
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
            <h1 className="cn__title">{title}</h1>

            <div className="cn__notes">
              {intro.map((line) => (
                <p className="cn__note" key={line}>
                  {line}
                </p>
              ))}
            </div>

            {details.length > 0 ? (
              <dl className="sps__details">
                {details.map((detail) => (
                  <div className="sps__detail" key={detail.title}>
                    <dt className="sps__term">{detail.title}</dt>
                    <dd className="cn__note">{detail.text}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>

          <div className="cn__right">
            <ContactForm
              topic="sponsorship"
              organizationLabel="Company or organization"
              organizationRequired
              submitLabel="Send inquiry"
              doneTitle="Your inquiry is with us"
              doneNote="Someone will read it and write back about the expo hall."
            />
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
