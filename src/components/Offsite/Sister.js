'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import './Sister.css'
import FolderSheet from './FolderSheet'
import { SISTER } from './sister-data'
import { useNearViewport, useScrolledPast } from './use-deferred-load'
import { useTrackProgress, span } from './use-track-progress'

// Between the poster and the film: what this conference is about.
//
// A folder with three tabs, on the same navy as both. Scrolling slides the
// next sheet up over the one before it; a tab goes straight to its own.
//
// ARRIVE: the stretch of the track in which each sheet comes up.
// REST: where on the track a sheet lies still, which is where its tab goes.
const ARRIVE = [null, [0.2, 0.44], [0.62, 0.86]]
const REST = [0.06, 0.53, 0.93]
const IN_FRONT = 0.55 // how far up a sheet is when it counts as the one in front

export default function Sister() {
  const sheetRefs = useRef([])
  const [active, setActive] = useState(0)
  const [onScreen, setOnScreen] = useState(false)

  const frame = useCallback((p) => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let front = 0
    ARRIVE.forEach((range, i) => {
      if (!range) return
      const up = span(p, range[0], range[1])
      if (up >= IN_FRONT) front = i
      const shown = still ? Number(up >= IN_FRONT) : up
      const sheet = sheetRefs.current[i]
      if (sheet) sheet.style.transform = `translate3d(0, ${((1 - shown) * 101).toFixed(2)}%, 0)`
    })
    setActive(front)
  }, [])

  const trackRef = useTrackProgress(frame)
  // This section starts right under the poster, so "near" is true from the first
  // moment and its three films would race the opening for the connection. They
  // wait until the visitor has started down the page.
  const close = useNearViewport(trackRef, '60% 0px')
  const near = useScrolledPast(0.1) && close

  useEffect(() => {
    const track = trackRef.current
    if (!track) return undefined
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(track)
    return () => observer.disconnect()
  }, [trackRef])

  const open = (i) => {
    const track = trackRef.current
    if (!track) return
    const { top, height } = track.getBoundingClientRect()
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: window.scrollY + top + (height - window.innerHeight) * REST[i],
      behavior: still ? 'instant' : 'smooth',
    })
  }

  return (
    <section className="st" ref={trackRef} aria-labelledby="st-title">
      <div className="st__stage">
        <h2 className="st__title" id="st-title">
          {SISTER.title}
        </h2>

        <div className="st__folder">
          <div className="st__tabs">
            {SISTER.subjects.map((item, i) => (
              <button
                type="button"
                className="st__tab"
                key={item.subject}
                aria-label={item.subject}
                aria-current={active === i ? 'true' : undefined}
                onClick={() => open(i)}
              >
                <span className="st__long">{item.subject}</span>
                <span className="st__short">{item.short}</span>
              </button>
            ))}
          </div>

          <div className="st__sheets">
            {SISTER.subjects.map((item, i) => (
              <FolderSheet
                key={item.subject}
                item={item}
                front={active === i}
                arrived={active >= i}
                near={near}
                onScreen={onScreen}
                sheetRef={(el) => {
                  sheetRefs.current[i] = el
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
