'use client'

import { useEffect, useRef, useState } from 'react'
import { formatTime } from './format-time'

// The film on its own, over everything. A native modal dialog, so Escape, the
// focus trap and handing focus back to the play button come with it.
//
// With a mouse the pointer becomes the word for what a click does, set the way
// the site sets its large lines, over a hairline. The plain close button is
// there for touch and for the keyboard.
const FADE = 450 // ms, picture and music together

export default function ReelPlayer({ cut, title, onClose }) {
  const dialogRef = useRef(null)
  const videoRef = useRef(null)
  const pointerRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [time, setTime] = useState({ now: 0, all: 0 })

  useEffect(() => {
    const dialog = dialogRef.current
    const root = document.documentElement
    const before = root.style.overflow
    dialog.showModal()
    root.style.overflow = 'hidden'
    videoRef.current?.play()?.catch(() => {})
    return () => {
      root.style.overflow = before
      if (dialog.open) dialog.close()
    }
  }, [])

  // The word trails the pointer a little.
  useEffect(() => {
    const dialog = dialogRef.current
    const label = pointerRef.current
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined

    let target = null
    let at = null
    let raf = 0
    const move = (e) => {
      target = { x: e.clientX, y: e.clientY }
      at = at ?? target
      label.dataset.on = e.target.closest('.rp__bar, .rp__close') ? '' : '1'
    }
    const away = () => {
      label.dataset.on = ''
    }
    const tick = () => {
      if (target) {
        at = { x: at.x + (target.x - at.x) * 0.2, y: at.y + (target.y - at.y) * 0.2 }
        label.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`
      }
      raf = requestAnimationFrame(tick)
    }
    dialog.addEventListener('pointermove', move)
    dialog.addEventListener('pointerleave', away)
    raf = requestAnimationFrame(tick)
    return () => {
      dialog.removeEventListener('pointermove', move)
      dialog.removeEventListener('pointerleave', away)
      cancelAnimationFrame(raf)
    }
  }, [])

  // The music goes down with the picture instead of being cut off. (An iPhone
  // does not let a page set the volume; there it simply stops at the end.)
  useEffect(() => {
    if (!leaving) return undefined
    const dialog = dialogRef.current
    const video = videoRef.current
    const from = video.volume
    const start = performance.now()
    let raf = 0
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / FADE))
      video.volume = from * (1 - t)
      if (t < 1) raf = requestAnimationFrame(tick)
      // Closed rather than just taken away, so focus goes back to the button.
      // Its close event is what tells the section.
      else dialog.close()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [leaving])

  const leave = () => setLeaving(true)

  const toggle = () => {
    const video = videoRef.current
    if (video.paused) video.play()?.catch(() => {})
    else video.pause()
  }

  const readTime = (e) => {
    const { currentTime, duration } = e.currentTarget
    setTime({ now: currentTime, all: Number.isFinite(duration) ? duration : 0 })
  }

  return (
    <dialog
      className="rp"
      ref={dialogRef}
      aria-label={title}
      data-leaving={leaving ? '' : undefined}
      onCancel={(e) => {
        // Escape. A second one closes at once, which the browser insists on.
        e.preventDefault()
        leave()
      }}
      onClose={onClose}
      onClick={leave}
      data-lenis-prevent
    >
      <video
        className="rp__video"
        ref={videoRef}
        src={cut.reel}
        poster={cut.poster}
        muted={muted}
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={readTime}
        onTimeUpdate={readTime}
      />

      <button type="button" className="rp__close" onClick={leave}>
        Close
      </button>

      <div className="rp__bar" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="rp__toggle" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d={playing ? 'M1 0h3v12H1zM8 0h3v12H8z' : 'M1 0l10 6-10 6z'} fill="currentColor" />
          </svg>
        </button>
        <input
          className="rp__seek"
          type="range"
          min="0"
          max={time.all || 1}
          step="0.05"
          value={time.now}
          aria-label="Position in the film"
          aria-valuetext={`${formatTime(time.now)} of ${formatTime(time.all)}`}
          onChange={(e) => {
            const next = Number(e.target.value)
            videoRef.current.currentTime = next
            setTime({ ...time, now: next })
          }}
        />
        <span className="rp__time">{formatTime(time.now)}</span>
        <button type="button" className="rp__toggle" onClick={() => setMuted(!muted)} aria-label="Sound" aria-pressed={!muted}>
          <svg viewBox="0 0 20 16" width="20" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M1 5.5v5h3l4.5 4v-13L4 5.5z" fill="currentColor" stroke="none" />
            <path d={muted ? 'M12.5 5l6 6M18.5 5l-6 6' : 'M12 5a4 4 0 0 1 0 6M14.5 2.5a7.5 7.5 0 0 1 0 11'} />
          </svg>
        </button>
      </div>

      <div className="rp__pointer" ref={pointerRef} aria-hidden="true">
        <span className="rp__word">Close</span>
      </div>
    </dialog>
  )
}
