// What the visitor answered, where it is kept, and who is told about it.

const CONSENT_KEY = 'aapm-cookie-consent'
export const REOPEN_EVENT = 'hfw-cookie-settings'

export const NONE = { necessary: true, analytics: false, marketing: false }
export const ALL = { necessary: true, analytics: true, marketing: true }

// A browser that blocks storage answers null: the question is asked again, and
// every tag stays on its denied default.
export function readConsent() {
  try {
    return JSON.parse(window.localStorage.getItem(CONSENT_KEY) || 'null')
  } catch {
    return null
  }
}

// The tags load with every storage type denied (components/Analytics), so
// without this the buttons would change nothing.
export function saveConsent(prefs) {
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(prefs))
  } catch {
    // Not kept past this visit; the tags below still get the answer.
  }

  // First and unconditionally: LinkedIn is not mounted until marketing consent
  // exists, and gtag is absent whenever NEXT_PUBLIC_GA_ID is unset.
  window.dispatchEvent(new CustomEvent('aapm-consent-change', { detail: prefs }))

  if (typeof window.gtag !== 'function') return
  window.gtag('consent', 'update', {
    analytics_storage: prefs.analytics ? 'granted' : 'denied',
    ad_storage: prefs.marketing ? 'granted' : 'denied',
    ad_user_data: prefs.marketing ? 'granted' : 'denied',
    ad_personalization: prefs.marketing ? 'granted' : 'denied',
  })
}

export function reopenConsent() {
  window.dispatchEvent(new Event(REOPEN_EVENT))
}
