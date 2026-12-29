'use client'

import { useCallback, useRef, useState } from 'react'
import './Reel.css'
import { FILM } from './film-data'
import { REEL } from './reel-data'
import ReelPlayer from './ReelPlayer'
import { formatTime } from './format-time'
import { useFilmCut, useFilmPlayback } from './use-film-cut'
import { useTrackProgress, span, lerp } from './use-track-progress'

// OPTION B. A statement with a small film under it. Scrolling lifts the
// statement away and grows the film to the whole screen, where it carries a
// title and a button that opens it in a player of its own.
//
// The box is always the size of the screen and only ever scaled, so nothing is
// laid out again while it grows. The prints slide over the last screen of the
// track, so the growing is done well before the halfway mark.
const GROWN = 0.42
const TOP = 0.62 // where the small film starts, in stage heights

const smooth = (t) => t * t * (3 - 2 * t)

export default function Reel() {
  const boxRef = useRef(null)
  const videoRef = useRef(null)
  const statementRef = useRef(null)
  const centreRef = useRef(null)
  const overlayRef = useRef(null)
  const [open, setOpen] = useState(false)

  const frame = useCallback((p) => {
    const box = boxRef.current
    if (!box) return
    const w = box.offsetWidth
    const h = box.offsetHeight
    const t = smooth(span(p, 0, GROWN))
    const scale = lerp(w < h ? 0.64 : 0.47, 1, t)
    const top = lerp(TOP * h, 0, t)

    box.style.transform = `translate3d(${((w * (1 - scale)) / 2).toFixed(1)}px, ${top.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`
    if (statementRef.current) {
      statementRef.current.style.transform = `translate3d(0, ${(top - TOP * h).toFixed(1)}px, 0)`
    }
    // The button rides on the middle of the film and is never scaled.
    if (centreRef.current) {
      const middle = top + (h * scale) / 2 - h / 2
      centreRef.current.style.transform = `translate3d(0, ${middle.toFixed(1)}px, 0)`
    }
    if (overlayRef.current) {
      overlayRef.current.style.setProperty('--shown', smooth(span(p, GROWN * 0.72, GROWN)).toFixed(3))
    }
  }, [])

  const trackRef = useTrackProgress(frame)
  const cut = useFilmCut(trackRef)
  useFilmPlayback(videoRef, cut, !open)

  return (
    <section className="rl" id="film" ref={trackRef} aria-labelledby="rl-statement">
      <div className="rl__stage" ref={overlayRef}>
        <div className="rl__statement" ref={statementRef}>
          <p className="rl__label">{REEL.label}</p>
          <h2 className="rl__words" id="rl-statement">
            {REEL.statement.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </h2>
        </div>

        <div className="rl__box" ref={boxRef} aria-hidden="true">
          <video
            className="rl__video"
            ref={videoRef}
            src={cut?.src}
            poster={cut?.poster}
            preload="none"
            muted
            loop
            playsInline
          />
          <div className="rl__dim" />
        </div>

        <div className="rl__centre" ref={centreRef}>
          <p className="rl__title">{REEL.title}</p>
          <button type="button" className="rl__play" onClick={() => setOpen(true)} disabled={!cut}>
            {REEL.play}
            <span className="rl__length">({formatTime(REEL.seconds)})</span>
            <svg viewBox="0 0 10 12" width="10" height="12" aria-hidden="true">
              <path d="M0 0l10 6-10 6z" fill="currentColor" />
            </svg>
          </button>
          <p className="rl__source">{FILM.source}</p>
        </div>

        <p className="rl__foot" aria-hidden="true">
          {REEL.foot.map((word) => (
            <span key={word}>{word}</span>
          ))}
        </p>
      </div>

      {open ? <ReelPlayer cut={cut} title={REEL.title} onClose={() => setOpen(false)} /> : null}
    </section>
  )
}
