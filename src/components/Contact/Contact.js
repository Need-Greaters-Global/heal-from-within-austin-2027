import Link from 'next/link'
import PageShell from '@/components/PageShell/PageShell'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import ContactForm from './ContactForm'

// The contact page, in the poster's language: the same navy ground, the same
// masthead, the same hairline rules, one display line at the top of the column.
// It replaces the first conference's contact page, which carried PepMed's name,
// its Washington dates and its mailbox.
//
// The ground is the brand pattern, not the poster's film. The film is the
// poster's one gesture; repeating it on every route spends it, and it is 3.5 MB.

export default function Contact({ registrationOpen = false }) {
  const { email } = CONFERENCE.contact

  return (
    <PageShell>
      <div className="cn__body">
        <div className="cn__left">
          <h1 className="cn__title">Write to the organizers</h1>

          <div className="cn__notes">
            <p className="cn__note">
              {registrationOpen
                ? 'Registration is open. This form is for everything else.'
                : 'Registration is not open yet. If you only want to hear when it does, join the announcement list instead and we will write first.'}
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

            <Link className="cn__back" href={registrationOpen ? '/register' : '/coming-soon#notify'}>
              {registrationOpen ? 'Register' : 'Join the announcement list'}
            </Link>
          </div>
        </div>

        <div className="cn__right">
          <ContactForm />
        </div>
      </div>
    </PageShell>
  )
}
