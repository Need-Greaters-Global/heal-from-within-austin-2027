'use client'

import { useEffect, useRef, useState } from 'react'
import { useNearViewport } from '@/components/Offsite/use-deferred-load'

// The expo hall as one collage: a few silent films running side by side with
// photographs between them. They all run only while the collage is on screen,
// and one button stops the lot, because they start by themselves. With reduced
// motion they do not start, and the same button starts them.
export default function HallCollage({ tiles }) {
  const boxRef = useRef(null)
  const near = useNearViewport(boxRef, '60% 0px')
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!near) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    setPlaying(true)
    return undefined
  }, [near])

  useEffect(() => {
    const box = boxRef.current
    if (!near || !playing || !box) return undefined
    const films = [...box.querySelectorAll('video')]
    const stop = () => films.forEach((film) => film.pause())

    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) films.forEach((film) => film.play()?.catch(() => {}))
      else stop()
    })
    watch.observe(box)
    return () => {
      watch.disconnect()
      stop()
    }
  }, [near, playing])

  return (
    <div className="sps__collage" ref={boxRef}>
      {tiles.map((tile) => (
        <div className="sps__tile" data-area={tile.area} key={tile.area}>
          {tile.video ? (
            // Keyed so that the sources are read once they are there.
            <video
              key={near ? 'near' : 'far'}
              poster={near ? tile.src : undefined}
              aria-label={tile.alt}
              preload={near ? 'auto' : 'none'}
              muted
              loop
              playsInline
            >
              {near && tile.small ? (
                <source src={tile.small} type="video/mp4" media="(max-width: 640px)" />
              ) : null}
              {near ? <source src={tile.video} type="video/mp4" /> : null}
            </video>
          ) : (
            <img src={tile.src} alt={tile.alt} loading="lazy" decoding="async" />
          )}
        </div>
      ))}
      <button className="sps__toggle" type="button" onClick={() => setPlaying(!playing)}>
        {playing ? 'Pause' : 'Play'}
        <span className="sps__sr"> the expo hall films</span>
      </button>
    </div>
  )
}
