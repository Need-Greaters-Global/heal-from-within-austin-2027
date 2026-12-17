'use client'

import { useEffect, useRef } from 'react'
import { VENUE } from './venue-data'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import './Venue.css'

// Where the conference is, after the sections about where it has been.
//
// It arrives and then it stops. Everything above this point is pinned,
// scrubbed or flying, and the page needs one place to stand still before it
// asks for an email; what it does not need is to appear all at once with no
// ceremony after all that. So the section reveals itself as the reader comes
// to it, in the order someone would read it, and is then finished moving.
//
// Two classes do it. `vn--armed` is what hides things, and it is added here
// rather than rendered, so the markup that leaves the server is already
// visible and stays visible if this never runs. `vn--in` is added once the
// section has entered and is never removed: scrolling back up does not rewind
// it, because a thing that re-animates every time it is passed is a thing
// that never settles.
export default function Venue() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Someone who has asked for less motion gets the section, not the show.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Arming hides things, and the section has already been painted visible,
    // so for one frame the transitions would run backwards: everything would
    // fade out before it faded in. `vn--cut` kills every transition while the
    // hidden state is applied, and comes off two frames later, once the
    // browser has taken that state as the starting point.
    el.classList.add('vn--cut', 'vn--armed')
    requestAnimationFrame(() => {
      requestAnimationFrame(() => el.classList.remove('vn--cut'))
    })

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          el.classList.add('vn--in')
          io.disconnect()
        }
      },
      // A fifth of the way up from the bottom: the head is reading before the
      // reader has stopped scrolling, which is what makes it feel like the
      // page arriving rather than a thing starting.
      { rootMargin: '0px 0px -20% 0px', threshold: 0 },
    )

    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section className="vn" ref={ref} aria-labelledby="vn-title">
      <div className="vn__inner">
        <header className="vn__head">
          <p className="vn__label" data-rise="1">
            {VENUE.label}
          </p>
          <h2 className="vn__title" id="vn-title" data-rise="2">
            {VENUE.title}
          </h2>
          <p className="vn__note" data-rise="3">
            {VENUE.note}
          </p>
          <p className="vn__when" data-rise="4">
            {CONFERENCE.dateline}
          </p>
        </header>

        <figure className="vn__lead" data-reveal="1">
          <span className="vn__frame">
            <img src={VENUE.lead.src} alt={VENUE.lead.caption} loading="lazy" />
          </span>
          <figcaption>{VENUE.lead.caption}</figcaption>
        </figure>

        <ul className="vn__grid">
          {VENUE.shots.map((shot, i) => (
            <li className="vn__cell" key={shot.src} data-reveal={i + 2}>
              <figure>
                <span className="vn__frame">
                  <img src={shot.src} alt={shot.caption} loading="lazy" />
                </span>
                <figcaption>{shot.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <p className="vn__credit" data-rise="5">
          {VENUE.credit}
        </p>
      </div>
    </section>
  )
}
