'use client'

import { useEffect, useRef, useState } from 'react'
import { SOCIALS, initials, photoUrl } from '@/lib/speakers'

// One speaker to a row, in the poster's language: the name as large as the row
// carries, a hairline between people, and the portrait stepping left, right,
// left down the page the way Heal, From and Within do. The biography is on the
// page, not behind a click; only the rest of a long one is folded away.

// How many people are drawn before the reader asks for the rest.
const FIRST = 8

function Biography({ speaker }) {
  const ref = useRef(null)
  const [open, setOpen] = useState(false)
  const [cut, setCut] = useState(false)

  // The stylesheet keeps the first seven lines. Whether that hides anything
  // depends on the width of the column, so it is measured, and a biography
  // that fits gets no button.
  useEffect(() => {
    if (open) return undefined
    const text = ref.current
    const watch = new ResizeObserver(() => setCut(text.scrollHeight > text.clientHeight + 1))
    watch.observe(text)
    return () => watch.disconnect()
  }, [open])

  return (
    <div className="spk__bio">
      <p className={open ? 'spk__biotext' : 'spk__biotext spk__biotext--cut'} ref={ref}>
        {speaker.bio}
      </p>
      {cut || open ? (
        <button className="spk__more" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Show less' : 'Read on'}
          <span className="spk__sr"> about {speaker.name}</span>
        </button>
      ) : null}
    </div>
  )
}

function Row({ speaker }) {
  const src = photoUrl(speaker)
  const links = Object.keys(SOCIALS).filter((network) => speaker[network])

  return (
    <li className="spk__row">
      <div className="spk__portrait">
        {src ? (
          <img src={src} alt="" loading="lazy" decoding="async" />
        ) : (
          <span aria-hidden="true">{initials(speaker.name)}</span>
        )}
      </div>

      <div className="spk__who">
        {speaker.tag ? <p className="spk__tag">{speaker.tag}</p> : null}
        <h3 className="spk__name">{speaker.name}</h3>
        {speaker.title ? <p className="spk__line">{speaker.title}</p> : null}
        {speaker.organization ? <p className="spk__line">{speaker.organization}</p> : null}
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

      {speaker.bio ? <Biography speaker={speaker} /> : null}
    </li>
  )
}

export default function SpeakerRows({ speakers }) {
  const ref = useRef(null)
  const [all, setAll] = useState(false)
  const shown = all ? speakers : speakers.slice(0, FIRST)

  // Each row comes in once, from its portrait's side. Armed here, so without
  // the script the rows are simply there.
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
      { rootMargin: '0px 0px -18% 0px' },
    )
    for (const row of list.children) io.observe(row)
    return () => io.disconnect()
  }, [shown.length])

  return (
    <>
      <ul className="spk__rows" ref={ref}>
        {shown.map((speaker) => (
          <Row speaker={speaker} key={speaker.id} />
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
