'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { SOCIALS, initials, photoUrl } from '@/lib/speakers'

// A roster, drawn small because there may be forty of them: a portrait, a name
// and a line each, three across with a hairline over every row. Pressing one
// opens it in place across the full width, with the portrait larger and the
// biography beside it. One is open at a time.

// How many people are drawn before the reader asks for the rest.
const FIRST = 12

function Face({ speaker }) {
  const src = photoUrl(speaker)
  const role = [speaker.title, speaker.organization].filter(Boolean).join(', ')

  return (
    <>
      <span className="spk__portrait">
        {src ? (
          <img src={src} alt="" loading="lazy" decoding="async" />
        ) : (
          <span aria-hidden="true">{initials(speaker.name)}</span>
        )}
      </span>
      <span className="spk__who">
        <span className="spk__name">{speaker.name}</span>
        {role ? <span className="spk__line">{role}</span> : null}
        {speaker.tag ? <span className="spk__tag">{speaker.tag}</span> : null}
      </span>
    </>
  )
}

function Row({ speaker, open, onToggle }) {
  const panel = useId()
  const links = Object.keys(SOCIALS).filter((network) => speaker[network])
  const hasMore = Boolean(speaker.bio) || links.length > 0

  // Open is a data attribute and not a class: the arrival below adds a class
  // of its own to this element, and React would write over it.
  return (
    <li className="spk__row" data-open={open || undefined}>
      <h3 className="spk__head">
        {hasMore ? (
          <button
            className="spk__face"
            type="button"
            aria-expanded={open}
            aria-controls={open ? panel : undefined}
            onClick={onToggle}
          >
            <Face speaker={speaker} />
            <span className="spk__sign" aria-hidden="true" />
          </button>
        ) : (
          <span className="spk__face">
            <Face speaker={speaker} />
          </span>
        )}
      </h3>

      {open ? (
        <div className="spk__panel" id={panel}>
          {speaker.bio ? <p className="spk__bio">{speaker.bio}</p> : null}
          {links.length > 0 ? (
            <p className="spk__links">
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
      ) : null}
    </li>
  )
}

export default function SpeakerRows({ speakers }) {
  const ref = useRef(null)
  const [all, setAll] = useState(false)
  const [openId, setOpenId] = useState(null)
  const shown = all ? speakers : speakers.slice(0, FIRST)

  // Each one comes in once, from the side. Armed here, so without the script
  // they are simply there.
  useEffect(() => {
    const list = ref.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    list.classList.add('spk__rows--armed')
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('spk__row--in')
          io.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    for (const row of list.children) io.observe(row)
    return () => io.disconnect()
  }, [shown.length])

  return (
    <>
      <ul className="spk__rows" ref={ref}>
        {shown.map((speaker) => (
          <Row
            speaker={speaker}
            key={speaker.id}
            open={openId === speaker.id}
            onToggle={() => setOpenId(openId === speaker.id ? null : speaker.id)}
          />
        ))}
      </ul>
      {shown.length < speakers.length ? (
        <button className="spk__all" type="button" onClick={() => setAll(true)}>
          Show all {speakers.length} speakers
        </button>
      ) : null}
    </>
  )
}
