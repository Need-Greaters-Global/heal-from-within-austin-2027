'use client'

import { useState, useEffect } from 'react'
import './CookieConsent.css'

// Tell Google Analytics what the visitor just chose. The tag loads with every
// storage type denied (see components/Analytics/GoogleAnalytics.js), so without
// this call the toggles below would change nothing and the Reject button would
// be decoration. Guarded because the tag only renders when NEXT_PUBLIC_GA_ID is
// set, so on a preview deployment there is nothing to talk to.
function syncConsent(prefs) {
  // The LinkedIn Insight Tag is not loaded at all until marketing consent
  // exists, so unlike GA4 it cannot be told after the fact — it has to be
  // mounted. This is what tells it to. Broadcast first and unconditionally:
  // gtag is absent whenever NEXT_PUBLIC_GA_ID is unset, and an early return
  // below would silently take LinkedIn down with it.
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('aapm-consent-change', { detail: prefs }))
  }

  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('consent', 'update', {
    analytics_storage: prefs.analytics ? 'granted' : 'denied',
    ad_storage: prefs.marketing ? 'granted' : 'denied',
    ad_user_data: prefs.marketing ? 'granted' : 'denied',
    ad_personalization: prefs.marketing ? 'granted' : 'denied',
  })
}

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
    syncConsent(allAccepted)
    setVisible(false)
  }

  function savePrefs() {
    localStorage.setItem('aapm-cookie-consent', JSON.stringify(prefs))
    syncConsent(prefs)
    setVisible(false)
  }

  function rejectAll() {
    const minimal = { necessary: true, analytics: false, marketing: false }
    localStorage.setItem('aapm-cookie-consent', JSON.stringify(minimal))
    syncConsent(minimal)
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
