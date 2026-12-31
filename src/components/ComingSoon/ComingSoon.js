import './ComingSoon.css'
import { CONFERENCE } from './conference'
import LogoLoop from './LogoLoop'
import MotionToggle from './MotionToggle'
import Opening from './Opening'
import WaitlistForm from './WaitlistForm'
import { SPONSORSHIP } from '@/components/Sponsorship/sponsorship-data'

// The coming-soon page as a poster: one dark full-bleed ground and the name
// across it, a word to a row, stepping left, right, left. A hairline between
// the rows, and the small text in whatever space each word leaves. The layout
// follows the Digital Design Days reference Ali picked on 2026-12-25; it
// replaced a masthead with one centred line at the foot.
//
// The name is set in type here and drawn in the logo beside it. The logo is
// small on purpose: it is the signature, and the words are the poster.
//
// The ground is in .ch__media. It currently renders the brand pattern on navy,
// which needs no permission from anybody. A photograph or a film goes in the
// same slot when one is cleared: see the note in ComingSoon.css.

// Where and when. The days are a description list (day is the term, the date
// is its description), laid out in two columns through display:contents.
function Facts() {
  return (
    <div className="ch__facts">
      <dl className="ch__dates">
        {CONFERENCE.days.map((day) => (
          <div className="ch__date" key={day.label}>
            <dt className="ch__factlabel">{day.label}</dt>
            <dd className="ch__factdate">{day.date}</dd>
          </div>
        ))}
      </dl>

      <p className="ch__venue">
        {CONFERENCE.venue.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </p>
    </div>
  )
}

export default function ComingSoon({ registrationOpen = false }) {
  return (
    <section className="ch">
      {/* Holds the poster back and plays the logo in front of it, once a
          visit. It renders no element of its own: what it moves is the
          masthead's own logo. */}
      <Opening />

      <div className="ch__media" aria-hidden="true">
        {CONFERENCE.media ? (
          <>
            {/* The still sits under the film, so it is what shows while the
                film loads and what stays when the viewer has asked for
                reduced motion. */}
            <img className="ch__shot" src={CONFERENCE.media.poster} alt="" />
            {/* It does not start itself. On autoplay the browser fetches it
                the moment the page is parsed, which is the moment the opening
                is holding everything back and waiting for the logo: two
                megabytes of film and one of logo over the same connection,
                and the film already seconds in by the time anyone sees it.
                Opening.js starts it instead, when the poster is uncovered.
                The still above carries the ground until then, and goes on
                carrying it for a visitor with no JavaScript. */}
            <video
              className="ch__shot ch__shot--film"
              preload="none"
              muted
              loop
              playsInline
              poster={CONFERENCE.media.poster}
            >
              <source src={CONFERENCE.media.src} type="video/mp4" />
            </video>
          </>
        ) : (
          <div className="ch__pattern" />
        )}
        <div className="ch__wash" />
      </div>

      <div className="ch__inner">
        <h1 className="ch__sr">Heal From Within</h1>

        <div className="ch__row">
          <span className="ch__word" aria-hidden="true">
            Heal
          </span>
          <nav className="ch__nav">
            <a className="ch__navlink" href="/sponsorship">
              {SPONSORSHIP.navLabel}
            </a>
            <a className="ch__navlink" href="/contact">
              Contact
            </a>
          </nav>
          <Facts />
        </div>

        <div className="ch__row ch__row--turn">
          <div className="ch__lockup">
            {/* The lockup, animated. What it is and why it changes shape is
                in LogoLoop. */}
            <LogoLoop className="ch__mark" alt="Heal From Within, 2027 Conference, Austin" />

            {/* Both of these are drawn into the band on a wide screen. They
                are kept in the markup for the narrow one, where they are the
                only place the academy appears, and the academy's name is left
                to a screen reader at every width so that what is said matches
                what is shown. */}
            <span className="ch__rule" aria-hidden="true" />
            <img
              className="ch__partner"
              src="/brand/aapm-horizontal-white.png"
              alt="American Academy of Peptide Medicine"
              width="784"
              height="240"
            />
          </div>

          <span className="ch__word" aria-hidden="true">
            From
          </span>
          <MotionToggle />
        </div>

        <div className="ch__row">
          <span className="ch__word" aria-hidden="true">
            Within
          </span>
          <div className="ch__bottom">
            <p className="ch__statement">{CONFERENCE.statement}</p>
            {registrationOpen ? (
              <a className="ch__cta" href="/register">
                Register
              </a>
            ) : (
              <WaitlistForm />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
