'use client'

import { useEffect, useRef } from 'react'

// One picture, full size, over a dimmed field. Escape closes it, the arrow
// keys walk the set, and focus goes back where it came from on close.
export default function Lightbox({ photo, photos, onChange, onClose }) {
  const closeRef = useRef(null)
  const returnTo = useRef(null)

  useEffect(() => {
    returnTo.current = document.activeElement
    closeRef.current?.focus()
    return () => {
      if (returnTo.current instanceof HTMLElement) returnTo.current.focus()
    }
  }, [])

  useEffect(() => {
    const index = photos.findIndex((p) => p.id === photo.id)
    const key = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onChange(photos[(index + 1) % photos.length])
      if (e.key === 'ArrowLeft') onChange(photos[(index - 1 + photos.length) % photos.length])
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [photo, photos, onChange, onClose])

  return (
    <div
      className="sg__lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Picture ${photo.id}`}
      onClick={onClose}
    >
      <button type="button" className="sg__close" ref={closeRef} onClick={onClose}>
        Close
      </button>
      <figure
        className="sg__frame"
        style={{ aspectRatio: `${photo.w} / ${photo.h}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <img src={photo.src} alt={`Picture ${photo.id}`} />
      </figure>
      <p className="sg__hint">Use the arrow keys to move between pictures.</p>
    </div>
  )
}
