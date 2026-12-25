import Link from 'next/link'
import PageShell from '@/components/PageShell/PageShell'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main>
      <PageShell>
        <div className="cn__body">
          <div className="cn__left">
            <h1 className="cn__title">Page not found</h1>
            <div className="cn__notes">
              <p className="cn__note">The page you are looking for does not exist or has moved.</p>
              <Link className="cn__back" href="/coming-soon">
                Go to the front page
              </Link>
            </div>
          </div>
        </div>
      </PageShell>
    </main>
  )
}
