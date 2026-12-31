'use client'

import { reopenConsent } from './consent'

// The way back to an answer already given, at the foot of every page.
export default function CookieButton({ className }) {
  return (
    <button type="button" className={`cookie-reopen ${className || ''}`} onClick={reopenConsent}>
      Cookies
    </button>
  )
}
