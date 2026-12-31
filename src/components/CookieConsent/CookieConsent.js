'use client'

import { useEffect, useRef, useState } from 'react'
import { ALL, NONE, REOPEN_EVENT, readConsent, saveConsent } from './consent'
import './CookieConsent.css'

const DELAY = 1500

// On a phone the first screen has no free edge: the strip would lie over the
// line under the name or its button. It waits for the visitor to scroll on.
// Nothing is lost by waiting, since every tag is denied until the answer.
const PHONE = '(max-width: 900px)'
const SCROLLED = 0.4

const OPTIONS = [
  { id: 'analytics', name: 'Analytics', about: 'Help us understand site usage' },
  { id: 'marketing', name: 'Marketing', about: 'Personalized content and ads' },
]

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [prefs, setPrefs] = useState(NONE)
  const titleRef = useRef(null)
  const openerRef = useRef(null)

  useEffect(() => {
    if (readConsent()) return undefined
    if (window.matchMedia(PHONE).matches) {
      const ask = () => {
        if (window.scrollY < window.innerHeight * SCROLLED) return
        window.removeEventListener('scroll', ask)
        setVisible(true)
      }
      window.addEventListener('scroll', ask, { passive: true })
      ask()
      return () => window.removeEventListener('scroll', ask)
    }
    const timer = setTimeout(() => setVisible(true), DELAY)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    function reopen() {
      openerRef.current = document.activeElement
      setPrefs({ ...NONE, ...readConsent() })
      setSettingsOpen(true)
      setVisible(true)
    }
    window.addEventListener(REOPEN_EVENT, reopen)
    return () => window.removeEventListener(REOPEN_EVENT, reopen)
  }, [])

  // The settings replace the button that opened them, so the keyboard is taken
  // to their first line instead of being dropped back at the top of the page.
  useEffect(() => {
    if (visible && settingsOpen) titleRef.current?.focus()
  }, [visible, settingsOpen])

  // While the strip is up, nothing the keyboard reaches may stop underneath it.
  useEffect(() => {
    document.documentElement.classList.toggle('has-cookie', visible)
    return () => document.documentElement.classList.remove('has-cookie')
  }, [visible])

  function answer(choice) {
    saveConsent(choice)
    setPrefs(choice)
    setVisible(false)
    setSettingsOpen(false)
    openerRef.current?.focus()
    openerRef.current = null
  }

  if (!visible) return null

  return (
    <section className={`cookie ${settingsOpen ? 'cookie--settings' : ''}`} aria-label="Cookies">
      {!settingsOpen ? (
        <>
          <p className="cookie__text">
            We use cookies to improve your experience and analyze site traffic.{' '}
            <a href="/privacy" className="cookie__link">Privacy Policy</a>
          </p>
          <div className="cookie__actions">
            <button type="button" className="cookie__btn" onClick={() => answer(ALL)}>Accept</button>
            <button type="button" className="cookie__btn" onClick={() => answer(NONE)}>Reject</button>
            <button type="button" className="cookie__btn cookie__btn--quiet" onClick={() => setSettingsOpen(true)}>
              Settings
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="cookie__text" ref={titleRef} tabIndex={-1}>Manage your cookie preferences.</p>
          <div className="cookie__options">
            <label className="cookie__option">
              <span className="cookie__option-info">
                <span className="cookie__option-name">Necessary</span>
                <span className="cookie__option-desc">Required for site functionality</span>
              </span>
              <input type="checkbox" checked disabled readOnly />
            </label>
            {OPTIONS.map(({ id, name, about }) => (
              <label className="cookie__option" key={id}>
                <span className="cookie__option-info">
                  <span className="cookie__option-name">{name}</span>
                  <span className="cookie__option-desc">{about}</span>
                </span>
                <input
                  type="checkbox"
                  checked={prefs[id]}
                  onChange={() => setPrefs({ ...prefs, [id]: !prefs[id] })}
                />
              </label>
            ))}
          </div>
          <div className="cookie__actions">
            <button type="button" className="cookie__btn" onClick={() => answer(prefs)}>Save</button>
            <button type="button" className="cookie__btn cookie__btn--quiet" onClick={() => setSettingsOpen(false)}>
              Back
            </button>
          </div>
        </>
      )}
    </section>
  )
}
