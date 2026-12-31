import { useEffect, useState } from 'react'
import { FILM } from './film-data'
import { useMoving } from './motion'
import { useNearViewport } from './use-deferred-load'

// Which of the film's two cuts this screen gets, and again if it is turned.
// Null until the section is close, so nothing is fetched before that.
export function useFilmCut(trackRef) {
  const near = useNearViewport(trackRef, '60% 0px')
  const [cut, setCut] = useState(null)

  useEffect(() => {
    if (!near) return undefined
    const upright = window.matchMedia('(max-aspect-ratio: 4/5)')
    const pick = () => setCut(upright.matches ? FILM.tall : FILM.wide)
    pick()
    upright.addEventListener('change', pick)
    return () => upright.removeEventListener('change', pick)
  }, [near])

  return cut
}

// Runs the silent film while it is on screen and `active`, and only then.
export function useFilmPlayback(videoRef, cut, active = true) {
  const moving = useMoving()

  useEffect(() => {
    const video = videoRef.current
    if (!cut || !video || !active || !moving) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play()?.catch(() => {})
      else video.pause()
    })
    watch.observe(video)
    return () => {
      watch.disconnect()
      video.pause()
    }
  }, [videoRef, cut, active, moving])
}
