import { VENUE } from './venue-data'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import './Venue.css'

// Where the conference is, after the sections about where it has been.
//
// Deliberately still. Everything above this point is pinned, scrubbed or
// flying, and the page needs one place to stop moving before it asks for an
// email. A server component for the same reason: there is nothing here to
// run.
export default function Venue() {
  return (
    <section className="vn" aria-labelledby="vn-title">
      <div className="vn__inner">
        <header className="vn__head">
          <p className="vn__label">{VENUE.label}</p>
          <h2 className="vn__title" id="vn-title">
            {VENUE.title}
          </h2>
          <p className="vn__note">{VENUE.note}</p>
          <p className="vn__when">{CONFERENCE.dateline}</p>
        </header>

        <figure className="vn__lead">
          <img src={VENUE.lead.src} alt={VENUE.lead.caption} loading="lazy" />
          <figcaption>{VENUE.lead.caption}</figcaption>
        </figure>

        <ul className="vn__grid">
          {VENUE.shots.map((shot) => (
            <li className="vn__cell" key={shot.src}>
              <figure>
                <img src={shot.src} alt={shot.caption} loading="lazy" />
                <figcaption>{shot.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <p className="vn__credit">{VENUE.credit}</p>
      </div>
    </section>
  )
}
