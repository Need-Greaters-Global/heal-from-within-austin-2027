'use client'

import { useEffect, useRef, useState } from 'react'
import { SOCIALS, initials, photoUrl } from '@/lib/speakers'
import SpeakerPoster from './SpeakerPoster'

// Large portraits and large names, three to a row. Pressing somebody gives
// them the whole screen: SpeakerPoster.

// Two rows of three before the reader asks for the rest: there may be forty,
// and all of them at this size is a page of its own.
const FIRST = 6

// Nobody is opened onto an empty screen.
const hasMore = (speaker) =>
  Boolean(speaker.bio) || Object.keys(SOCIALS).some((network) => speaker[network])

function Speaker({ speaker, turn, onOpen }) {
  const src = photoUrl(speaker)
  const opens = hasMore(speaker)
  const role = [speaker.title, speaker.organization].filter(Boolean).join(', ')

  const face = (
    <>
      <span className="spk__portrait">
        {src ? (
          <img src={src} alt="" loading="lazy" decoding="async" />
        ) : (
          <span aria-hidden="true">{initials(speaker.name)}</span>
        )}
        {opens ? <span className="spk__sign" aria-hidden="true" /> : null}
      </span>
      <span className="spk__name">{speaker.name}</span>
      {role ? <span className="spk__line">{role}</span> : null}
    </>
  )

  return (
    <li className="spk__one" style={{ '--spk-turn': turn }}>
      <h3 className="spk__head">
        {opens ? (
          <button className="spk__face" type="button" aria-haspopup="dialog" onClick={onOpen}>
            {face}
          </button>
        ) : (
          <span className="spk__face">{face}</span>
        )}
      </h3>
    </li>
  )
}

export default function SpeakerRows({ speakers }) {
  const ref = useRef(null)
  const [all, setAll] = useState(false)
  const [openId, setOpenId] = useState(null)
  const opened = speakers.find((speaker) => speaker.id === openId)
  const readable = speakers.filter(hasMore)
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

  const step = (by) => {
    const at = readable.findIndex((speaker) => speaker.id === openId)
    setOpenId(readable[(at + by + readable.length) % readable.length].id)
  }

  return (
    <>
      <ul className="spk__rows" ref={ref}>
        {shown.map((speaker, i) => (
          <Speaker
            speaker={speaker}
            key={speaker.id}
            turn={i % 3}
            onOpen={() => setOpenId(speaker.id)}
          />
        ))}
      </ul>
      {shown.length < speakers.length ? (
        <button className="spk__all" type="button" onClick={() => setAll(true)}>
          Show all {speakers.length} speakers
        </button>
      ) : null}
      {opened ? (
        <SpeakerPoster
          speaker={opened}
          onStep={readable.length > 1 ? step : undefined}
          onClose={() => setOpenId(null)}
        />
      ) : null}
    </>
  )
}
