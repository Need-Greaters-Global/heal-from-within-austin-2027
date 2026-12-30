'use client'

import { useCallback, useEffect, useRef } from 'react'
import { SOCIALS, initials, photoUrl } from '@/lib/speakers'
import './SpeakerPoster.css'

// One speaker, given the whole screen the way the conference is on the first
// one: the portrait comes in from the left, the name and the words from the
// right. A native modal dialog, so the focus, Escape and the page behind it
// are the browser's to look after.

function Arrow({ back }) {
  return (
    <svg width="22" height="22" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d={back ? 'M13 8H3M7 4L3 8l4 4' : 'M3 8h10M9 4l4 4-4 4'}
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function SpeakerPoster({ speaker, onStep, onClose }) {
  const dialog = useRef(null)
  const side = useRef(null)
  const src = photoUrl(speaker)
  const links = Object.keys(SOCIALS).filter((network) => speaker[network])
  const role = [speaker.title, speaker.organization].filter(Boolean).join(', ')

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  // The next person starts at the top, on whichever of the two scrolls.
  useEffect(() => {
    dialog.current.scrollTop = 0
    side.current.scrollTop = 0
  }, [speaker.id])

  // Fades before it closes; `close` is what tells the page.
  const leave = useCallback((event) => {
    event.preventDefault()
    const el = dialog.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.animate({ opacity: [1, 0] }, { duration: still ? 0 : 260, easing: 'ease', fill: 'forwards' })
      .finished.then(() => el.close())
      .catch(() => {})
  }, [])

  const key = (event) => {
    if (!onStep) return
    if (event.key === 'ArrowRight') onStep(1)
    if (event.key === 'ArrowLeft') onStep(-1)
  }

  return (
    <dialog
      className="spp"
      ref={dialog}
      aria-labelledby="spp-name"
      data-lenis-prevent
      onCancel={leave}
      onClose={onClose}
      onKeyDown={key}
    >
      <button className="spp__round spp__close" type="button" aria-label="Close" onClick={leave}>
        <svg width="22" height="22" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </button>

      <div className="spp__portrait" key={`portrait-${speaker.id}`}>
        {src ? <img src={src} alt="" /> : <span aria-hidden="true">{initials(speaker.name)}</span>}
      </div>

      <div className="spp__side" ref={side}>
        <div className="spp__body" key={speaker.id}>
          {speaker.tag ? <p className="spp__tag">{speaker.tag}</p> : null}
          <h3 className="spp__name" id="spp-name">
            {speaker.name}
          </h3>
          <div className="spp__words">
            {role ? <p className="spp__role">{role}</p> : null}
            {speaker.bio ? <p className="spp__bio">{speaker.bio}</p> : null}
            {links.length > 0 ? (
              <p className="spp__links">
                {links.map((network) => (
                  <a
                    key={network}
                    href={speaker[network]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${speaker.name} on ${SOCIALS[network].label}`}
                  >
                    {SOCIALS[network].label}
                  </a>
                ))}
              </p>
            ) : null}
          </div>
        </div>

        {onStep ? (
          <div className="spp__steps">
            <button className="spp__round" type="button" aria-label="Previous speaker" onClick={() => onStep(-1)}>
              <Arrow back />
            </button>
            <button className="spp__round" type="button" aria-label="Next speaker" onClick={() => onStep(1)}>
              <Arrow />
            </button>
          </div>
        ) : null}
      </div>
    </dialog>
  )
}
