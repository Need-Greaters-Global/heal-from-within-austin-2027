'use client'

import { useCallback, useRef } from 'react'
import './Film.css'
import { FILM } from './film-data'
import { useTrackProgress, span, easeOut } from './use-track-progress'
import { useFilmCut, useFilmPlayback } from './use-film-cut'

// One film that opens from a window on the navy to the whole screen while the
// section is pinned. The prints then slide up over it (PrintStack.css), which
// takes the last full screen of the track, so everything here has to be done
// by the halfway mark.
const OPEN_END = 0.26

export default function Film() {
  const windowRef = useRef(null)
  const copyRef = useRef(null)
  const videoRef = useRef(null)

  const frame = useCallback((p) => {
    const t = easeOut(span(p, 0, OPEN_END))
    if (windowRef.current) {
      windowRef.current.style.clipPath = `inset(${((1 - t) * 14).toFixed(2)}% ${((1 - t) * 16).toFixed(2)}%)`
    }
    if (copyRef.current) {
      const c = easeOut(span(p, 0.08, 0.3))
      copyRef.current.style.opacity = c.toFixed(3)
      copyRef.current.style.transform = `translate3d(0, ${((1 - c) * 48).toFixed(1)}px, 0)`
    }
  }, [])

  const trackRef = useTrackProgress(frame)
  const cut = useFilmCut(trackRef)
  useFilmPlayback(videoRef, cut)

  return (
    <section className="fm" id="film" ref={trackRef} aria-labelledby="fm-title">
      <div className="fm__stage">
        <div className="fm__window" ref={windowRef} aria-hidden="true">
          <video
            className="fm__video"
            ref={videoRef}
            src={cut?.src}
            poster={cut?.poster}
            preload="none"
            muted
            loop
            playsInline
          />
          <div className="fm__wash" />
        </div>

        <div className="fm__copy" ref={copyRef}>
          <h2 className="fm__title" id="fm-title">
            {FILM.title}
          </h2>
          <div className="fm__foot">
            <p className="fm__text">{FILM.text}</p>
            <p className="fm__source">{FILM.source}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
