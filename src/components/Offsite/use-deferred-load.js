'use client'

import { useEffect, useState } from 'react'

// Whether a section is close enough that it is worth fetching what is in it.
//
// The two sections under the poster carry about seven megabytes of
// photographs between them, and `loading="lazy"` defers none of it. Both
// sections are pinned, so every picture's layout position sits just under the
// fold however far the page has scrolled, and the browser reads that as
// nearly visible and asks for all of them at once. On a phone opened from a
// text message, that is the whole page's data spent before anyone has
// scrolled past the first screen.
//
// So the decision is made here instead, from where the section actually is.
// Once true it stays true: a picture that has been asked for is not unasked
// for, and the observer has nothing left to watch.
export function useNearViewport(ref, margin = '150% 0px') {
  const [near, setNear] = useState(false)

  useEffect(() => {
    if (near) return undefined

    const node = ref.current
    if (!node) return undefined

    // Where there is no observer, everything loads as it did before.
    if (typeof IntersectionObserver !== 'function') {
      setNear(true)
      return undefined
    }

    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        watch.disconnect()
        setNear(true)
      },
      { rootMargin: margin },
    )

    watch.observe(node)
    return () => watch.disconnect()
  }, [ref, margin, near])

  return near
}

// Whether the visitor has started going down the page.
//
// For a section that begins where the first screen ends, there is no distance
// at which "nearly visible" is not also "while the poster is still loading":
// an observer generous enough to be a head start fires before anything has
// been looked at. So this asks about the visitor instead of the geometry. A
// quarter of a screen is enough to know they are going somewhere, and there
// is a whole pinned track to scroll through before what it unlocks is needed.
export function useScrolledPast(screens = 0.25) {
  const [past, setPast] = useState(false)

  useEffect(() => {
    if (past) return undefined

    const look = () => {
      if (window.scrollY <= window.innerHeight * screens) return
      window.removeEventListener('scroll', look)
      setPast(true)
    }

    // A reload can restore the scroll position partway down the page.
    look()
    window.addEventListener('scroll', look, { passive: true })
    return () => window.removeEventListener('scroll', look)
  }, [screens, past])

  return past
}
