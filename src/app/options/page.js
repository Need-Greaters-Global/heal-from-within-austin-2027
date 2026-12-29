import Link from 'next/link'
import PageShell from '@/components/PageShell/PageShell'
import { OPTIONS } from './options-data'
import './options.css'

// A working page for the client's review. Linked from nowhere, never indexed.
export const metadata = {
  title: 'Options',
  robots: { index: false, follow: false },
}

export default function OptionsPage() {
  return (
    <PageShell>
      <div className="op">
        <h1 className="cn__title">Pick one</h1>
        <ul className="op__list">
          {OPTIONS.map((option) => (
            <li key={option.id}>
              <Link className="op__row" href={option.href}>
                <span className="op__id">{option.id}</span>
                <span className="op__title">{option.title}</span>
                <span className="op__text">{option.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  )
}
