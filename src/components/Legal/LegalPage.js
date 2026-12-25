import PageShell from '@/components/PageShell/PageShell'
import './Legal.css'

// Privacy and Terms: one reading column inside the page frame. The sections
// are the page's own, passed in as children.
export default function LegalPage({ title, updated, children }) {
  return (
    <main>
      <PageShell>
        <article className="lg">
          <h1 className="cn__title lg__title">{title}</h1>
          <p className="lg__updated">Last updated: {updated}</p>
          {children}
        </article>
      </PageShell>
    </main>
  )
}
