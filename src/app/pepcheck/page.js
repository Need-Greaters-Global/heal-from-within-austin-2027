import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import { PEPCHECK_STORE, pepcheckRedirectFor } from '@/lib/pepcheck-links'
import '../terms/legal.css'
import '../app/app.css'

// The landing page behind the printed PepCheck QR codes on the congress
// backdrops. Once the App Store listing is live an iPhone is sent straight
// there; until then, and on any other device, this page is shown. The QR is
// printed once and never changes, so the switch lives here, not in the code.
export const dynamic = 'force-dynamic'

const POINTS = [
  ['Grades the source', 'Where a peptide comes from and how it was handled, scored from what you know about it.'],
  ['Weighs clinical oversight', 'How much licensed medical supervision stands behind the prescription and the product.'],
  ['Built by AAPM', 'Developed by the American Academy of Peptide Medicine for patients and clinicians.'],
]

export default async function PepCheckPage() {
  const userAgent = (await headers()).get('user-agent') ?? ''
  const target = pepcheckRedirectFor(userAgent)
  if (target) redirect(target)

  return (
    <>
      <Navbar dark={false} />

      <div className="legal app-page">
        <div className="legal__inner">
          <p className="legal__updated">American Academy of Peptide Medicine</p>
          <h1 className="legal__title">PepCheck</h1>
          <p className="app-page__lede">
            Check how trustworthy a peptide source is, and how much clinical oversight stands behind it, before
            you use it. Free for iPhone.
          </p>

          <div className="app-badges">
            {PEPCHECK_STORE.live ? (
              <a className="app-badge" href={PEPCHECK_STORE.url}>
                <span className="app-badge__label">Download on the</span>
                <span className="app-badge__store">{PEPCHECK_STORE.label}</span>
              </a>
            ) : (
              <span className="app-badge app-badge--soon" aria-label="App Store: coming soon">
                <span className="app-badge__label">{PEPCHECK_STORE.label}</span>
                <span className="app-badge__note">Coming soon</span>
              </span>
            )}
          </div>

          <p className="app-page__hint">
            {PEPCHECK_STORE.live
              ? 'Scanned this from a banner? Your iPhone should already be in the App Store; if not, tap the badge above.'
              : 'PepCheck is in App Store review. Keep this page bookmarked: the badge becomes a download link the moment it is approved.'}
          </p>

          <div className="legal__content">
            {POINTS.map(([title, body]) => (
              <section className="legal__section" key={title}>
                <h2>{title}</h2>
                <p>{body}</p>
              </section>
            ))}
            <section className="legal__section">
              <h2>Privacy</h2>
              <p>
                What the app collects and how to delete it: <a href="/pepcheck/privacy">PepCheck privacy policy</a>.
              </p>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
