'use client'

import { useEffect } from 'react'
import { setMoving, useMoving } from '@/components/Offsite/motion'

// Stops and starts everything on the page that moves by itself. The poster's own
// film is started by Opening.js, so it is stopped here; the others ask useMoving.
export default function MotionToggle() {
  const moving = useMoving()

  useEffect(() => () => setMoving(true), [])

  function toggle() {
    const film = document.querySelector('.ch__shot--film')
    if (moving) film?.pause()
    else film?.play()?.catch(() => {})
    setMoving(!moving)
  }

  return (
    <button
      type="button"
      className="ch__motion"
      onClick={toggle}
      aria-label={moving ? 'Pause the moving pictures' : 'Play the moving pictures'}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        {moving ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M4.5 2.5v11l9-5.5z" />}
      </svg>
    </button>
  )
}
