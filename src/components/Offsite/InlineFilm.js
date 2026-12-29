'use client'

import { useCallback, useRef } from 'react'
import './InlineFilm.css'
import { FILM } from './film-data'
import { INLINE_FILM } from './inline-film-data'
import { useFilmCut, useFilmPlayback } from './use-film-cut'
import { useTrackProgress, span, lerp } from './use-track-progress'

// OPTION C. One line across the screen with the film running inside it, the
// size of a word. Scrolling grows the film out of its gap until it is the whole
// screen.
//
// The film's box is always the size of the screen. It is scaled down over the
// gap and cut to the gap's shape, and both are undone together. The gap is
// measured rather than assumed, because the line wraps on a phone.
const HOLD = 0.06 // the line stands still for a moment first
const GROWN = 0.46
const FACES = 0.18

const smooth = (t) => t * t * (3 - 2 * t)

export default function InlineFilm({ registrationOpen = false }) {
  const stageRef = useRef(null)
  const lineRef = useRef(null)
  const gapRef = useRef(null)
  const boxRef = useRef(null)
  const videoRef = useRef(null)
  const footRef = useRef(null)

  const frame = useCallback((p) => {
    const stage = stageRef.current
    const gap = gapRef.current
    const box = boxRef.current
    if (!stage || !gap || !box) return

    const from = stage.getBoundingClientRect()
    const slot = gap.getBoundingClientRect()
    const w = from.width
    const h = from.height
    const t = smooth(span(p, HOLD, GROWN))

    // What is seen, in screen px.
    const seenW = lerp(slot.width, w, t)
    const seenH = lerp(slot.height, h, t)
    const x = lerp(slot.left - from.left + slot.width / 2, w / 2, t)
    const y = lerp(slot.top - from.top + slot.height / 2, h / 2, t)

    // The smallest scale that still covers it; the rest is cut away.
    const scale = Math.max(seenW / w, seenH / h)
    const cutX = Math.max(0, (w - seenW / scale) / 2)
    // On a phone the tall film loses height to the gap. The faces are in its
    // upper part, so most of what goes comes off the bottom.
    const cutY = Math.max(0, h - seenH / scale)
    const cutTop = cutY * FACES
    const middle = (cutTop + seenH / scale / 2) * scale
    const round = (slot.height * 0.12 * (1 - t)) / scale

    box.style.transform = `translate3d(${(x - (w * scale) / 2).toFixed(1)}px, ${(y - middle).toFixed(1)}px, 0) scale(${scale.toFixed(5)})`
    box.style.clipPath = `inset(${cutTop.toFixed(1)}px ${cutX.toFixed(1)}px ${(cutY - cutTop).toFixed(1)}px round ${round.toFixed(1)}px)`
    box.style.visibility = 'visible'

    if (lineRef.current) lineRef.current.style.opacity = (1 - span(p, HOLD, GROWN * 0.62)).toFixed(3)

    // Out of reach as well as out of sight until it is there to be read.
    const shown = smooth(span(p, GROWN * 0.84, GROWN))
    stage.style.setProperty('--shown', shown.toFixed(3))
    if (footRef.current) footRef.current.style.visibility = shown > 0 ? 'visible' : 'hidden'
  }, [])

  const trackRef = useTrackProgress(frame)
  const cut = useFilmCut(trackRef)
  useFilmPlayback(videoRef, cut)

  return (
    <section className="il" id="film" ref={trackRef} aria-labelledby="il-line">
      <div className="il__stage" ref={stageRef}>
        <h2 className="il__line" id="il-line" ref={lineRef}>
          <span>{INLINE_FILM.before}</span> <span className="il__gap" ref={gapRef} />{' '}
          <span>{INLINE_FILM.after}</span>
        </h2>

        <div className="il__box" ref={boxRef} aria-hidden="true">
          <video
            className="il__video"
            ref={videoRef}
            src={cut?.src}
            poster={cut?.poster}
            preload="none"
            muted
            loop
            playsInline
          />
          <div className="il__wash" />
        </div>

        <div className="il__foot" ref={footRef}>
          <p className="il__source">{FILM.source}</p>
          <a className="il__link" href={registrationOpen ? '/register' : '#notify'}>
            {INLINE_FILM.link}
            <svg viewBox="0 0 24 16" aria-hidden="true">
              <path d="M0 8h22M15 1l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  )
}
