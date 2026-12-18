import "./ComingSoon.css";
import { CONFERENCE } from "./conference";
import WaitlistForm from "./WaitlistForm";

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
  );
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
            <div className="ch__lockup">
              {/* The co-brand lockup, as the brand team delivered it on
                16 December. It is one piece of artwork, and it does not sit
                still: the conference mark cycles from the words to the H, the
                lectern and the helix and back, while the conference line, the
                hairline and the academy beside it stay put. That cycling is
                the thing Elias asked for on this page.

                It is an animated image rather than a video, so it starts and
                loops on its own; the -still source is its first frame, for
                anyone who has asked for less motion.

                The band is 10:3. Below 641px there is no width left to read it
                at, so narrow screens get the square mark instead, which is the
                same loop without the academy, and the academy's own mark goes
                underneath. The media queries on the sources mean only one of
                the two loops is ever fetched. */}
              <picture className="ch__mark">
                <source
                  media="(min-width: 641px) and (prefers-reduced-motion: reduce)"
                  srcSet="/brand/animation/hfw-austin-2027-logo-loop-with-aapm-transparent-white-still.png"
                />
                <source
                  media="(min-width: 641px)"
                  srcSet="/brand/animation/hfw-austin-2027-logo-loop-with-aapm-transparent-white.webp"
                />
                <source
                  media="(prefers-reduced-motion: reduce)"
                  srcSet="/brand/animation/hfw-austin-2027-logo-loop-fast-transparent-white-still.png"
                />
                <img
                  src="/brand/animation/hfw-austin-2027-logo-loop-fast-transparent-white.webp"
                  alt="Heal From Within, 2027 Conference, Austin"
                  width="1080"
                  height="1080"
                />
              </picture>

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
  );
}
