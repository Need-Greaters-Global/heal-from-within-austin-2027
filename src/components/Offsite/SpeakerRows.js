'use client'

import { Fragment, useEffect, useId, useRef, useState } from 'react'
import { SOCIALS, initials, photoUrl } from '@/lib/speakers'

// Large portraits and large names, three to a row. Pressing somebody opens
// their biography across the full width under the row they are in.

// Two rows of three before the reader asks for the rest: there may be forty,
// and all of them at this size is a page of its own.
const FIRST = 6

const linksOf = (speaker) => Object.keys(SOCIALS).filter((network) => speaker[network])

function Speaker({ speaker, turn, open, panelId, onToggle }) {
  const src = photoUrl(speaker)
  const hasMore = Boolean(speaker.bio) || linksOf(speaker).length > 0
  const role = [speaker.title, speaker.organization].filter(Boolean).join(', ')

  const face = (
    <>
      <span className="spk__portrait">
        {src ? (
          <img src={src} alt="" loading="lazy" decoding="async" />
        ) : (
          <span aria-hidden="true">{initials(speaker.name)}</span>
        )}
        {hasMore ? <span className="spk__sign" aria-hidden="true" /> : null}
      </span>
      <span className="spk__name">{speaker.name}</span>
      {role ? <span className="spk__line">{role}</span> : null}
    </>
  )

  return (
    <li className="spk__one" style={{ '--spk-turn': turn }}>
      <h3 className="spk__head">
        {hasMore ? (
          <button
            className="spk__face"
            type="button"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            onClick={onToggle}
          >
            {face}
          </button>
        ) : (
          <span className="spk__face">{face}</span>
        )}
      </h3>
    </li>
  )
}

function Panel({ speaker, id }) {
  const ref = useRef(null)
  const links = linksOf(speaker)

  // The portrait is tall, so what opened under it can be below the screen.
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ref.current.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' })
  }, [])

  return (
    <li className="spk__panel" id={id} ref={ref}>
      <div>
        <p className="spk__panelname">{speaker.name}</p>
        {speaker.tag ? <p className="spk__tag">{speaker.tag}</p> : null}
      </div>
      <div className="spk__words">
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
    </li>
  )
}

export default function SpeakerRows({ speakers }) {
  const ref = useRef(null)
  const panelId = useId()
  const [all, setAll] = useState(false)
  const [openId, setOpenId] = useState(null)
  const shown = all ? speakers : speakers.slice(0, FIRST)

  // Each one comes in once. Armed here, so without the script they are simply
  // there.
  useEffect(() => {
    const list = ref.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    list.classList.add('spk__rows--armed')
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('spk__one--in')
          io.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    for (const one of list.querySelectorAll('.spk__one')) io.observe(one)
    return () => io.disconnect()
  }, [shown.length])

  return (
    <>
      <ul className="spk__rows" ref={ref}>
        {shown.map((speaker, i) => (
          <Fragment key={speaker.id}>
            <Speaker
              speaker={speaker}
              turn={i % 3}
              open={openId === speaker.id}
              panelId={panelId}
              onToggle={() => setOpenId(openId === speaker.id ? null : speaker.id)}
            />
            {openId === speaker.id ? <Panel speaker={speaker} id={panelId} /> : null}
          </Fragment>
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
