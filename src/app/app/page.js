import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import { STORES, platformFromUserAgent, redirectTargetFor } from '@/lib/app-links'
import '../terms/legal.css'
import './app.css'

// The landing page behind the printed "download the app" QR codes. An iPhone
// is sent straight to the App Store once the listing is live; everyone else
// gets this page, so the QR keeps working before launch, on desktop, and on
// Android (where there is no app: the website carries the program and the
// ticket arrives by email).
export const dynamic = 'force-dynamic'

const FEATURES = [
  ['Agenda and My Schedule', 'The full two-day program, with the sessions you star filtered into your own schedule.'],
  ['Speakers', 'Faculty titles and biographies.'],
  ['Announcements', 'Room changes and schedule updates as they happen, with notifications.'],
  ['Your ticket', 'Sign in with your registration email and show your QR code at the door.'],
  ['Wellness Lounge', 'Book a complimentary Wellness IV or Longevity Quotient appointment.'],
]

function StoreBadge({ store }) {
  if (!store.live) {
    return (
      <span className="app-badge app-badge--soon" aria-label={`${store.label}: coming soon`}>
        <span className="app-badge__label">{store.label}</span>
        <span className="app-badge__note">Coming soon</span>
      </span>
    )
  }
  return (
    <a className="app-badge" href={store.url}>
      <span className="app-badge__label">Download on the</span>
      <span className="app-badge__store">{store.label}</span>
    </a>
  )
}

export default async function AppPage() {
  const userAgent = (await headers()).get('user-agent') ?? ''
  const target = redirectTargetFor(userAgent)
  if (target) redirect(target)

  const isAndroid = platformFromUserAgent(userAgent) === 'android'

  return (
    <>
      <Navbar dark={false} />

      <div className="legal app-page">
        <div className="legal__inner">
          <p className="legal__updated">AAPM Congress 2026 · September 17–18 · Washington, DC</p>
          <h1 className="legal__title">Get the congress app</h1>
          <p className="app-page__lede">
            The official companion app for iPhone puts the program, your ticket and every announcement in your pocket.
            Free for all attendees.
          </p>

          <div className="app-badges">
            <StoreBadge store={STORES.ios} />
          </div>

          <p className="app-page__hint">
            {isAndroid
              ? 'The app is available for iPhone only. On Android, the full program is on this website and your ticket QR code arrives by email.'
              : STORES.ios.live
                ? 'Scanned this from a poster? Your iPhone should already be in the App Store; if not, tap the badge above.'
                : 'The app is in App Store review. Keep this page bookmarked: the badge turns into a download link the moment it is approved.'}
          </p>

          <div className="legal__content">
            {FEATURES.map(([title, body]) => (
              <section className="legal__section" key={title}>
                <h2>{title}</h2>
                <p>{body}</p>
              </section>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
