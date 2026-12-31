import { useEffect, useRef } from 'react'
import { useMoving } from './motion'

// One sheet of the folder: what is said on the left, a silent film on the
// right. Only the sheet in front plays its film.
export default function FolderSheet({ item, front, arrived, near, onScreen, sheetRef }) {
  const videoRef = useRef(null)
  const moving = useMoving()
  const playing = moving && front && near && onScreen

  useEffect(() => {
    const video = videoRef.current
    if (!video || !playing) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    video.play()?.catch(() => {})
    return () => video.pause()
  }, [playing])

  return (
    <article className="st__sheet" data-arrived={arrived} ref={sheetRef}>
      <div className="st__words">
        <h3>{item.title}</h3>
        <p>
          <span className="sr-only">{item.subject}. </span>
          {item.text}
        </p>
      </div>
      <div className="st__film" aria-hidden="true">
        <video
          ref={videoRef}
          src={near ? `${item.film}.mp4` : undefined}
          poster={near ? `${item.film}.jpg` : undefined}
          style={{ objectPosition: item.focus }}
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
        />
      </div>
    </article>
  )
}
