'use client'

import { useState, useEffect } from 'react'
import './CookieConsent.css'

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [prefs, setPrefs] = useState({
    necessary: true,
    analytics: false,
    marketing: false,
  })

  useEffect(() => {
    const consent = localStorage.getItem('aapm-cookie-consent')
    if (!consent) {
      const timer = setTimeout(() => setVisible(true), 1500)
      return () => clearTimeout(timer)
    }
  }, [])

  function acceptAll() {
    const allAccepted = { necessary: true, analytics: true, marketing: true }
    localStorage.setItem('aapm-cookie-consent', JSON.stringify(allAccepted))
    setVisible(false)
  }

  function savePrefs() {
    localStorage.setItem('aapm-cookie-consent', JSON.stringify(prefs))
    setVisible(false)
  }

  function rejectAll() {
    const minimal = { necessary: true, analytics: false, marketing: false }
    localStorage.setItem('aapm-cookie-consent', JSON.stringify(minimal))
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="cookie">
      <div className="cookie__card">
        {!settingsOpen ? (
          <>
            <p className="cookie__text">
              We use cookies to improve your experience and analyze site traffic.
              <a href="/privacy" className="cookie__link"> Privacy Policy</a>
            </p>
            <div className="cookie__actions">
              <button className="cookie__btn cookie__btn--primary" onClick={acceptAll}>
                Accept
              </button>
              <button className="cookie__btn cookie__btn--secondary" onClick={() => setSettingsOpen(true)}>
                Settings
              </button>
              <button className="cookie__btn cookie__btn--ghost" onClick={rejectAll}>
                Reject
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="cookie__text">Manage your cookie preferences.</p>
            <div className="cookie__options">
              <label className="cookie__option">
                <span className="cookie__option-info">
                  <span className="cookie__option-name">Necessary</span>
                  <span className="cookie__option-desc">Required for site functionality</span>
                </span>
                <input type="checkbox" checked disabled />
              </label>
              <label className="cookie__option">
                <span className="cookie__option-info">
                  <span className="cookie__option-name">Analytics</span>
                  <span className="cookie__option-desc">Help us understand site usage</span>
                </span>
                <input
                  type="checkbox"
                  checked={prefs.analytics}
                  onChange={() => setPrefs({ ...prefs, analytics: !prefs.analytics })}
                />
              </label>
              <label className="cookie__option">
                <span className="cookie__option-info">
                  <span className="cookie__option-name">Marketing</span>
                  <span className="cookie__option-desc">Personalized content and ads</span>
                </span>
                <input
                  type="checkbox"
                  checked={prefs.marketing}
                  onChange={() => setPrefs({ ...prefs, marketing: !prefs.marketing })}
                />
              </label>
            </div>
            <div className="cookie__actions">
              <button className="cookie__btn cookie__btn--primary" onClick={savePrefs}>
                Save
              </button>
              <button className="cookie__btn cookie__btn--ghost" onClick={() => setSettingsOpen(false)}>
                Back
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
