'use client'

import { useMoving } from '@/components/Offsite/motion'

// The co-brand lockup the brand team delivered on 16 December 2026, in the one
// place both the masthead and the opening screen read it from.
//
// It is one piece of artwork and it does not sit still: the conference mark
// changes from the words to the H, the lectern and the helix and back, while
// the conference line, the hairline and the academy beside it stay put. An
// animated image rather than a video, so it starts and loops on its own; the
// -still sources are its first frame, for anyone who has asked for less
// motion.
//
// Two cuts of the same movement. The band is 10:3 and needs width to read, so
// below 641px it is swapped for the square cut, which is the same loop without
// the academy. The media queries mean only one of the two is ever fetched, and
// both places on the page ask for the same file, so it is fetched once.
//
// The square one is our own lighter copy, 246 KB against the brand team's 740:
// the same 109 frames and timings at 720 px, stored as the flat two-colour
// drawing it is. The opening waits for this file, on phones. If the artwork is
// ever redrawn, make the copy again.
const BAND =
  '/brand/animation/hfw-austin-2027-logo-loop-with-aapm-transparent-white'
const SQUARE =
  '/brand/animation/hfw-austin-2027-logo-loop-fast-transparent-white'

export default function LogoLoop({ className, alt }) {
  // An animated picture cannot be paused, so the button swaps in its first frame.
  const moving = useMoving()

  return (
    <picture className={className}>
      <source
        media="(min-width: 641px) and (prefers-reduced-motion: reduce)"
        srcSet={`${BAND}-still.png`}
      />
      <source media="(min-width: 641px)" srcSet={moving ? `${BAND}.webp` : `${BAND}-still.png`} />
      <source
        media="(prefers-reduced-motion: reduce)"
        srcSet={`${SQUARE}-still.png`}
      />
      {/* The first thing on the page worth having, and on the opening screen
          the only thing on it, so it is asked for ahead of the ground. */}
      <img
        src={moving ? `${SQUARE}-phone.webp` : `${SQUARE}-still.png`}
        alt={alt}
        width="1080"
        height="1080"
        fetchPriority="high"
      />
    </picture>
  )
}
