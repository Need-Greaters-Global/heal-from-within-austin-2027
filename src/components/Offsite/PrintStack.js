'use client'

import { useCallback, useRef } from 'react'
import './PrintStack.css'
import { PRINTS } from './offsite-data'
import { useTrackProgress, span, easeOut } from './use-track-progress'

// Prints landing one on top of the other, each with its own line over it.
//
// The section pulls itself a full screen up over the gallery with a negative
// margin, so while the gallery is still pinned this black stage simply scrolls
// across it. That reveal is plain scrolling: there is no code for it, and
// that is the point.

const STEPS = PRINTS.steps

export default function PrintStack() {
  const layerRefs = useRef([])
  const capRefs = useRef([])
  const fillRefs = useRef([])

  const frame = useCallback((p) => {
    // The track is divided evenly: one slice per print.
    const slice = 1 / STEPS.length

    for (let i = 0; i < STEPS.length; i += 1) {
      const t = easeOut(span(p, i * slice, i * slice + slice * 0.72))
      const layer = layerRefs.current[i]
      if (layer) {
        const y = (1 - t) * (window.innerHeight + 60)
        const rot = (1 - t) * (i % 2 ? 2.4 : -2.4)
        layer.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`
        layer.style.opacity = t > 0 ? '1' : '0'

        // The print underneath dims as this one settles over it.
        const under = layerRefs.current[i - 1]
        if (under) {
          const veil = under.querySelector('.ps__veil')
          if (veil) veil.style.opacity = (t * 0.5).toFixed(3)
        }
      }

      const cap = capRefs.current[i]
      if (cap) {
        // Each line holds its slice and hands over to the next.
        const inT = span(p, i * slice, i * slice + slice * 0.35)
        const outT = i === STEPS.length - 1 ? 0 : span(p, (i + 1) * slice - slice * 0.1, (i + 1) * slice + slice * 0.1)
        cap.style.opacity = String(Math.min(inT, 1 - outT))
        cap.style.transform = `translate3d(0, ${((1 - inT) * 18).toFixed(1)}px, 0)`
      }

      const fill = fillRefs.current[i]
      if (fill) fill.style.transform = `translate3d(${(-100 + t * 100).toFixed(1)}%, 0, 0)`
    }
  }, [])

  const trackRef = useTrackProgress(frame)

  return (
    <section className="ps" ref={trackRef} aria-label="The 2026 conference in numbers">
      <div className="ps__stage">
        <img className="ps__bleed" src={PRINTS.bleed} alt="" />
        <div className="ps__film" aria-hidden="true" />

        {STEPS.map((step, i) => (
          <div
            className="ps__layer"
            key={step.src}
            ref={(el) => {
              layerRefs.current[i] = el
            }}
          >
            <figure className="ps__print">
              <span className="ps__contact" aria-hidden="true" />
              <span className="ps__paper">
                {/* A step may carry a video instead of a photograph. `src` is
                    its poster, so the sheet is never blank while it loads. */}
                {step.video ? (
                  <video src={step.video} poster={step.src} autoPlay muted loop playsInline />
                ) : (
                  <img src={step.src} alt="" />
                )}
              </span>
              <span className="ps__film ps__film--print" data-variant={i % 3} aria-hidden="true" />
              <span className="ps__gloss" aria-hidden="true" />
              <span className="ps__veil" aria-hidden="true" />
            </figure>
          </div>
        ))}

        <div className="ps__captions">
          {STEPS.map((step, i) => (
            <p
              className="ps__caption"
              key={step.caption}
              ref={(el) => {
                capRefs.current[i] = el
              }}
            >
              {step.caption}
            </p>
          ))}
        </div>

        <div className="ps__tally" aria-hidden="true">
          {STEPS.map((step, i) => (
            <span className="ps__dot" key={step.src}>
              <span
                className="ps__fill"
                ref={(el) => {
                  fillRefs.current[i] = el
                }}
              />
            </span>
          ))}
        </div>

        {/* The same facts, in order, for anyone not scrolling through them. */}
        <ul className="ps__sr">
          {STEPS.map((step) => (
            <li key={step.caption}>{step.caption}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
