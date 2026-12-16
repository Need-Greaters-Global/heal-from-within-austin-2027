'use client'

import { useEffect, useRef } from 'react'

// How far a pinned section has been scrolled, 0 to 1, delivered on every frame.
//
// The value is handed to a callback rather than to state on purpose: these
// sections move dozens of elements per frame, and a React render per frame
// would cost far more than the transforms themselves. Callers write straight
// to style.transform and nothing re-renders.
//
// Returns the ref to put on the tall track element.
export function useTrackProgress(onFrame) {
  const trackRef = useRef(null)
  const cbRef = useRef(onFrame)
  cbRef.current = onFrame

  useEffect(() => {
    const track = trackRef.current
    if (!track) return undefined

    let raf = 0
    let last = -1

    const tick = () => {
      const rect = track.getBoundingClientRect()
      const travel = rect.height - window.innerHeight
      const p = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0
      if (p !== last) {
        last = p
        try {
          cbRef.current(p)
        } catch (error) {
          // One bad frame must not kill the loop, or the section freezes
          // halfway through its pin with no way back.
          console.error('[offsite] frame failed:', error)
        }
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return trackRef
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v))

// Progress across one slice of the track, as its own 0..1.
export const span = (p, from, to) => clamp01((p - from) / (to - from))

export const easeOut = (t) => 1 - Math.pow(1 - t, 3)

export const lerp = (a, b, t) => a + (b - a) * t
