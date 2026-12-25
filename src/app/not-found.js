import Link from 'next/link'
import PageShell from '@/components/PageShell/PageShell'
import './not-found.css'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main>
      <PageShell>
        <div className="nf">
          <h1 className="cn__title nf__title">Page not found</h1>
          <p className="cn__note">The page you are looking for does not exist or has moved.</p>
          <Link className="cn__back" href="/coming-soon">
            Go to the front page
          </Link>
        </div>
      </PageShell>
    </main>
  )
}
