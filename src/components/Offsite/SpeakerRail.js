'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { SOCIALS, initials, photoUrl } from '@/lib/speakers'

// Large portraits and large names on one line that runs sideways, so forty
// people take the same height as four. Pressing somebody opens their biography
// beside the portrait, and the line moves over to make room for it.

function Speaker({ speaker, open, onToggle }) {
  const panel = useId()
  const src = photoUrl(speaker)
  const links = Object.keys(SOCIALS).filter((network) => speaker[network])
  const hasMore = Boolean(speaker.bio) || links.length > 0
  const role = [speaker.title, speaker.organization].filter(Boolean).join(', ')

  const face = (
    <>
      <span className="spk__portrait">
        {src ? (
          <img src={src} alt="" loading="lazy" decoding="async" draggable="false" />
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
    <li className="spk__one" data-open={open || undefined}>
      <h3 className="spk__head">
        {hasMore ? (
          <button
            className="spk__face"
            type="button"
            aria-expanded={open}
            aria-controls={open ? panel : undefined}
            onClick={onToggle}
          >
            {face}
          </button>
        ) : (
          <span className="spk__face">{face}</span>
        )}
      </h3>

      {open ? (
        <div className="spk__panel" id={panel}>
          {speaker.tag ? <p className="spk__tag">{speaker.tag}</p> : null}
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

function Arrow({ back, ...props }) {
  return (
    <button className="spk__arrow" type="button" {...props}>
      <svg width="22" height="22" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d={back ? 'M13 8H3M7 4L3 8l4 4' : 'M3 8h10M9 4l4 4-4 4'}
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}

export default function SpeakerRail({ speakers }) {
  const rail = useRef(null)
  const [openId, setOpenId] = useState(null)
  // Which ends have more behind them. Neither, when everybody fits.
  const [more, setMore] = useState({ back: false, on: false })

  const measure = useCallback(() => {
    const el = rail.current
    const back = el.scrollLeft > 2
    const on = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
    setMore((was) => (was.back === back && was.on === on ? was : { back, on }))
  }, [])

  useEffect(() => {
    const watch = new ResizeObserver(measure)
    watch.observe(rail.current)
    return () => watch.disconnect()
  }, [measure])

  // They come in from the right, one after another, once. Armed here, so
  // without the script they are simply there.
  useEffect(() => {
    const el = rail.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    el.classList.add('spk__rail--armed')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.classList.add('spk__rail--in')
        io.disconnect()
      },
      { rootMargin: '0px 0px -20% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Opening somebody widens them, so they are brought to the left edge, where
  // there is room for the biography.
  useEffect(() => {
    if (openId) {
      const el = rail.current
      const one = el.querySelector('[data-open]')
      const edge = parseFloat(getComputedStyle(el).paddingLeft)
      el.scrollTo({ left: one.offsetLeft - edge })
    }
    measure()
  }, [openId, measure])

  const step = (direction) => {
    const el = rail.current
    const one = el.firstElementChild.getBoundingClientRect().width
    const count = Math.max(1, Math.floor(el.clientWidth / one) - 1)
    el.scrollBy({ left: direction * one * count })
  }

  return (
    <>
      <div className="spk__top">
        <h2 className="spk__title" id="spk-title">
          Speakers
        </h2>
        {more.back || more.on ? (
          <div className="spk__arrows">
            <Arrow back aria-label="Previous speakers" disabled={!more.back} onClick={() => step(-1)} />
            <Arrow aria-label="More speakers" disabled={!more.on} onClick={() => step(1)} />
          </div>
        ) : null}
      </div>

      <ul className="spk__rail" ref={rail} onScroll={measure}>
        {speakers.map((speaker) => (
          <Speaker
            speaker={speaker}
            key={speaker.id}
            open={openId === speaker.id}
            onToggle={() => setOpenId(openId === speaker.id ? null : speaker.id)}
          />
        ))}
      </ul>
    </>
  )
}
