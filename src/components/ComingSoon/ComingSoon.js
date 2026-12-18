import './ComingSoon.css'
import { CONFERENCE } from './conference'
import WaitlistForm from './WaitlistForm'

// The coming-soon page as a poster: one dark full-bleed ground, a masthead
// across the top, one centred display line at the foot, one button. Nothing
// scrolls. The structure follows offforum.com, which Ali picked as the
// reference. Two things there are not ours to copy:
//
//  - Its logo is a wide band, so it can span the top. Every form in our kit is
//    the same three-line block (the widest, the words alone, is 1.42:1), so the
//    block and the table of facts sit side by side instead, and the masthead
//    reads across the page without a horizontal lockup we do not have.
//  - Its display line is a high-contrast serif. The brand allows one typeface
//    for the logo, the titles and the body alike, so ours is Messina Sans in
//    capitals.
//
// The ground is in .ch__media. It currently renders the brand pattern on navy,
// which needs no permission from anybody. A photograph or a film goes in the
// same slot when one is cleared: see the note in ComingSoon.css.

// The box of facts, as the reference draws it: an outer rule and ONE vertical
// rule, nothing between the rows or between label and date. The days are a
// description list (day is the term, the date is its description), which lands
// in a two-column grid through display:contents on each pair.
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

export default function ComingSoon() {
  return (
    <section className="ch">
      <div className="ch__media" aria-hidden="true">
        {CONFERENCE.media ? (
          <>
            {/* The still sits under the film, so it is what shows while the
                film loads and what stays when the viewer has asked for
                reduced motion. */}
            <img className="ch__shot" src={CONFERENCE.media.poster} alt="" />
            <video
              className="ch__shot ch__shot--film"
              autoPlay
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
        <header className="ch__top">
          <div className="ch__mast">
            {/* Artwork, never type. Reversed, because the ground is dark.
                The wordmark re-set as HEAL FROM over WITHIN: 3.43:1, so it
                reads across the top without needing the width a single line
                does, and it still holds its cap height on a phone.
                NOT from the delivered kit. It is a proposal and needs Elias's
                sign-off before anybody outside NGG sees it; the note inside
                the file says what was and was not done to it. To revert to
                kit artwork, point this at
                /brand/logo/svg/hfw-austin-2027-words-reversed.svg. */}
            <div className="ch__lockup">
              <img
                className="ch__logo"
                src="/brand-proposed/hfw-austin-2027-words-2line-reversed.svg"
                alt="Heal From Within"
                width="2211"
                height="646"
              />
              {/* The co-brand, in the arrangement the brand team's own
                  animation uses: the conference on the left, a hairline, the
                  academy on the right. The academy rather than the 2026
                  event's mark, which belongs to last year's conference. */}
              <span className="ch__rule" aria-hidden="true" />
              <img
                className="ch__partner"
                src="/brand/aapm-horizontal-white.png"
                alt="American Academy of Peptide Medicine"
                width="784"
                height="240"
              />
            </div>
            <Facts />
          </div>

          <nav className="ch__nav">
            <a className="ch__navlink" href="/contact">
              Contact
            </a>
          </nav>
        </header>

        <div className="ch__bottom">
          <h1 className="ch__statement">{CONFERENCE.statement}</h1>
          <WaitlistForm />
        </div>
      </div>
    </section>
  )
}
