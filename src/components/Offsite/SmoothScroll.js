'use client'

import { useEffect } from 'react'

// Lenis smoothing. It is half of why the reference feels the way it does:
// the scenes are driven by scroll position, so easing the scroll eases
// everything downstream of it for free.
//
// Lenis keeps the native scrollbar and native scroll position, which is why
// position: sticky still works underneath it. Anyone who has asked for less
// motion gets plain scrolling instead.
export default function SmoothScroll() {
  useEffect(() => {
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (quiet.matches) return undefined

    let lenis
    let raf = 0
    let cancelled = false

    import('lenis')
      .then(({ default: Lenis }) => {
        if (cancelled) return
        lenis = new Lenis({ duration: 1.05, smoothWheel: true })
        const tick = (time) => {
          lenis.raf(time)
          raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      })
      .catch((error) => {
        // Plain scrolling is a perfectly good outcome; the sections read
        // scroll position either way.
        console.error('[offsite] smooth scroll unavailable:', error)
      })

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      lenis?.destroy()
    }
  }, [])

  return null
}
