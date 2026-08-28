'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { SPEAKERS } from './speakers-data'
import './Speakers.css'

const SOCIAL_ICONS = {
  instagram: {
    label: 'Instagram',
    path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zm0 2a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM17.75 5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z',
  },
  x: {
    label: 'X (Twitter)',
    path: 'M17.53 3H20.5l-6.56 7.5L21.5 21h-6.05l-4.74-6.2L5.29 21H2.32l7.02-8.02L2.5 3h6.2l4.28 5.66L17.53 3zm-1.06 16.2h1.68L7.6 4.7H5.8l10.67 14.5z',
  },
  tiktok: {
    label: 'TikTok',
    path: 'M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.78.12V9.77a5.76 5.76 0 0 0-.78-.05 5.68 5.68 0 1 0 5.68 5.68V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.34 4.34 0 0 1-3.24-1.48z',
  },
  linkedin: {
    label: 'LinkedIn',
    path: 'M4.98 4.5C4.98 5.88 3.87 7 2.5 7S.02 5.88.02 4.5 1.13 2 2.5 2s2.48 1.12 2.48 2.5zM.5 8.5h4V22h-4V8.5zm7.5 0h3.83v1.84h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.14V22h-4v-6.68c0-1.59-.03-3.64-2.22-3.64-2.22 0-2.56 1.73-2.56 3.53V22H8V8.5z',
  },
}

function SocialLinks({ socials, name }) {
  if (!socials) return null
  const stop = (e) => e.stopPropagation()
  return (
    <div className="speakers__socials">
      {Object.entries(SOCIAL_ICONS).map(([key, { label, path }]) => {
        const href = socials[key]
        if (!href) return null
        return (
          <a
            key={key}
            className="speakers__social"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${name} on ${label}`}
            onClick={stop}
            onKeyDown={stop}
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={path} />
            </svg>
          </a>
        )
      })}
    </div>
  )
}

function SpeakerModal({ speaker, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    // No body scroll lock: locking made the page jump to the top on open.
    // preventScroll keeps the focus move from scrolling the page.
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  const { name, role, org, tag, initials, img, bio, socials } = speaker

  // Portalled to <body>: an ancestor with a transform/filter turns
  // position:fixed into a local containing block, which pinned the drawer to
  // the section instead of the viewport.
  return createPortal(
    <div className="speakers__modal-backdrop" onClick={onClose}>
      <div
        className="speakers__modal"
        role="dialog"
        aria-modal="true"
        aria-label={`${name} — bio`}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="speakers__modal-close" onClick={onClose} aria-label="Close bio" ref={closeRef}>
          ×
        </button>
        <div className="speakers__modal-header">
          <div className="speakers__modal-img">
            {img ? (
              <img className="speakers__modal-photo" src={img} alt={name} />
            ) : (
              <span className="speakers__card-monogram" aria-hidden="true">{initials}</span>
            )}
          </div>
          <div className="speakers__modal-id">
            <span className="speakers__card-tag">{tag}</span>
            <h3 className="speakers__modal-name">{name}</h3>
            <p className="speakers__card-role">{role}</p>
            {org && <p className="speakers__card-org">{org}</p>}
            <SocialLinks socials={socials} name={name} />
          </div>
        </div>
        <div className="speakers__modal-bio">
          {bio.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </div>
    </div>,
    document.body
  )
}

export default function Speakers() {
  const [openSpeaker, setOpenSpeaker] = useState(null)

  return (
    <section className="speakers" id="speakers">
      <div className="speakers__inner">

        <div className="speakers__header">
          <div className="speakers__header-left">
            <h2 className="speakers__title">SPEAKERS</h2>
          </div>
          <div className="speakers__header-right">
            <p className="speakers__subtitle">
              Leading voices across peptide science, regulatory policy,
              regenerative medicine, and clinical practice — curated for impact.
            </p>
          </div>
        </div>

        <div className="speakers__grid">
          {SPEAKERS.filter((speaker) => !speaker.hidden).map((speaker, i) => {
            const { name, role, org, tag, initials, img, bio, socials, orgLogo } = speaker
            const hasBio = Boolean(bio?.length)
            return (
              <div
                key={i}
                className={`speakers__card${hasBio ? ' speakers__card--clickable' : ''}`}
                {...(hasBio && {
                  role: 'button',
                  tabIndex: 0,
                  'aria-haspopup': 'dialog',
                  onClick: () => setOpenSpeaker(speaker),
                  onKeyDown: (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setOpenSpeaker(speaker)
                    }
                  },
                })}
              >
                <div className="speakers__card-img">
                  {img ? (
                    <img className="speakers__card-photo" src={img} alt={name} loading="lazy" />
                  ) : (
                    <span className="speakers__card-monogram" aria-hidden="true">{initials}</span>
                  )}
                  {orgLogo && (
                    <img className="speakers__card-logo" src={orgLogo} alt={org ? `${org} logo` : ''} loading="lazy" />
                  )}
                </div>
                <div className="speakers__card-info">
                  <span className="speakers__card-tag">{tag}</span>
                  <h3 className="speakers__card-name">{name}</h3>
                  <p className="speakers__card-role">{role}</p>
                  {org && <p className="speakers__card-org">{org}</p>}
                  <SocialLinks socials={socials} name={name} />
                  {hasBio && <span className="speakers__card-more">Read Bio +</span>}
                </div>
              </div>
            )
          })}
        </div>

        <div className="speakers__footer">
          <p className="speakers__footer-text">Draft lineup — speakers confirmed on a rolling basis</p>
        </div>

      </div>

      {openSpeaker && (
        <SpeakerModal speaker={openSpeaker} onClose={() => setOpenSpeaker(null)} />
      )}
    </section>
  )
}
