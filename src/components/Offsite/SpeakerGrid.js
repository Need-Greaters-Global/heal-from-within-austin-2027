'use client'

import { useEffect, useRef, useState } from 'react'
import { SOCIALS, initials, photoUrl } from '@/lib/speakers'

// The cards and the biography that slides in from the right. The arrangement is
// the first conference's: a square portrait in grey that takes its colour under
// the pointer, a tag, the name, the line under it, and Read bio.

const ICONS = {
  linkedin:
    'M4.98 4.5C4.98 5.88 3.87 7 2.5 7S.02 5.88.02 4.5 1.13 2 2.5 2s2.48 1.12 2.48 2.5zM.5 8.5h4V22h-4V8.5zm7.5 0h3.83v1.84h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.14V22h-4v-6.68c0-1.59-.03-3.64-2.22-3.64-2.22 0-2.56 1.73-2.56 3.53V22H8V8.5z',
  instagram:
    'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zm0 2a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM17.75 5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z',
  x:
    'M17.53 3H20.5l-6.56 7.5L21.5 21h-6.05l-4.74-6.2L5.29 21H2.32l7.02-8.02L2.5 3h6.2l4.28 5.66L17.53 3zm-1.06 16.2h1.68L7.6 4.7H5.8l10.67 14.5z',
  tiktok:
    'M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.78.12V9.77a5.76 5.76 0 0 0-.78-.05 5.68 5.68 0 1 0 5.68 5.68V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.34 4.34 0 0 1-3.24-1.48z',
}

function Portrait({ speaker }) {
  const src = photoUrl(speaker)
  return (
    <span className="spk__portrait">
      {src ? <img src={src} alt="" loading="lazy" decoding="async" /> : <span aria-hidden="true">{initials(speaker.name)}</span>}
    </span>
  )
}

function Identity({ speaker, heading: Heading }) {
  const links = Object.keys(SOCIALS).filter((network) => speaker[network])
  return (
    <div className="spk__id">
      {speaker.tag ? <p className="spk__tag">{speaker.tag}</p> : null}
      <Heading className="spk__name">{speaker.name}</Heading>
      {speaker.title ? <p className="spk__line">{speaker.title}</p> : null}
      {speaker.organization ? <p className="spk__line spk__line--org">{speaker.organization}</p> : null}
      {links.length > 0 ? (
        <div className="spk__socials">
          {links.map((network) => (
            <a
              key={network}
              href={speaker[network]}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${speaker.name} on ${SOCIALS[network].label}`}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={ICONS[network]} />
              </svg>
            </a>
          ))}
        </div>
      ) : null}
    </div>
  )
}

// A real dialog element: the browser keeps the focus inside it, closes it on
// Escape and hands the focus back to the card that opened it.
function Biography({ speaker, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      className="spk__drawer"
      ref={ref}
      aria-label={`Biography of ${speaker.name}`}
      data-lenis-prevent
      onClose={onClose}
      onClick={(event) => {
        // The backdrop belongs to the dialog; its contents fill the box.
        if (event.target === ref.current) ref.current.close()
      }}
    >
      <div className="spk__sheet">
        <button className="spk__close" type="button" aria-label="Close" onClick={() => ref.current.close()}>
          ×
        </button>
        <div className="spk__sheethead">
          <Portrait speaker={speaker} />
          <Identity speaker={speaker} heading="h2" />
        </div>
        <p className="spk__biotext">{speaker.bio}</p>
      </div>
    </dialog>
  )
}

export default function SpeakerGrid({ speakers }) {
  const [open, setOpen] = useState(null)

  return (
    <>
      <ul className="spk__grid">
        {speakers.map((speaker) => (
          <li className="spk__card" key={speaker.id}>
            <Portrait speaker={speaker} />
            <Identity speaker={speaker} heading="h3" />
            {speaker.bio ? (
              <button className="spk__more" type="button" aria-haspopup="dialog" onClick={() => setOpen(speaker)}>
                Read bio<span className="spk__sr"> of {speaker.name}</span> <span aria-hidden="true">+</span>
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      {open ? <Biography speaker={open} onClose={() => setOpen(null)} /> : null}
    </>
  )
}
