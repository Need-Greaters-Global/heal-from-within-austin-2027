import crypto from 'crypto'

// Signed unsubscribe links.
//
// A campaign goes to hundreds of people who never asked for marketing mail, so
// every send carries a one-click opt-out. The link is signed rather than a bare
// `?email=` so a scraper can't walk the list unsubscribing other people — the
// only address a recipient can act on is the one in their own link.

// Its own key and never the panel's password: a link stays in somebody's inbox
// for years, and changing the password would have broken every one already sent.
function signingKey() {
  const key = process.env.UNSUBSCRIBE_SECRET
  if (!key) throw new Error('No signing key: set UNSUBSCRIBE_SECRET before sending mail.')
  return key
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

export function signEmail(email) {
  return crypto
    .createHmac('sha256', signingKey())
    .update(normalizeEmail(email))
    .digest('base64url')
    .slice(0, 32)
}

export function verifyUnsubscribeToken(email, token) {
  const expected = Buffer.from(signEmail(email))
  const provided = Buffer.from(String(token || ''))
  return expected.length === provided.length && crypto.timingSafeEqual(expected, provided)
}

export function unsubscribeUrl(baseUrl, email) {
  const url = new URL('/api/unsubscribe', baseUrl)
  url.searchParams.set('e', normalizeEmail(email))
  url.searchParams.set('t', signEmail(email))
  return url.toString()
}
