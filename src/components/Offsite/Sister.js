'use client'

import { useEffect, useRef } from 'react'
import './Sister.css'
import { SISTER } from './sister-data'

// Between the poster and the gallery. The navy half belongs to the poster above
// it and speaks for this conference; the white half belongs to the gallery
// below and says whose pictures those are. The edge between them is the point.
export default function Sister() {
  const ref = useRef(null)

  // Lights each line once, as it comes a quarter of the way up the screen.
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    el.classList.add('st--armed')
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('st__line--in')
          io.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -25% 0px' },
    )
    for (const line of el.querySelectorAll('.st__line')) io.observe(line)
    return () => io.disconnect()
  }, [])

  return (
    <>
      <section className="st" ref={ref} aria-labelledby="st-title">
        <h2 className="st__title" id="st-title">
          {SISTER.title}
        </h2>
        <ul className="st__lines">
          {SISTER.lines.map((line) => (
            <li className="st__line" key={line.text}>
              <span className="st__big">{line.text}</span>
              <span className="st__sub">{line.label}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="st__before">
        <p className="st__label">{SISTER.before.label}</p>
        <p className="st__caption">{SISTER.before.text}</p>
      </div>
    </>
  )
}
