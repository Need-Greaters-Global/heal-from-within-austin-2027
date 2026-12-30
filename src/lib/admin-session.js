import crypto from 'crypto'

// What the browser holds after somebody signs in to /admin: a pass that ends by
// itself, in place of the password. It is signed with the password, so changing
// ADMIN_PASSWORD signs everybody out, and there is no second secret to look
// after.

export const SESSION_COOKIE = 'hfw-admin'
export const SESSION_SECONDS = 12 * 60 * 60

// Slow on purpose: a stolen pass must not become a quick way to test guesses at
// the password that signed it. Worked out once per password.
const keys = new Map()
function keyFor(password) {
  if (!keys.has(password)) keys.set(password, crypto.scryptSync(password, 'hfw-admin-session', 32))
  return keys.get(password)
}

const sign = (expires, password) =>
  crypto.createHmac('sha256', keyFor(password)).update(`admin:${expires}`).digest('base64url')

export function createSession(password, now = Date.now()) {
  const expires = Math.floor(now / 1000) + SESSION_SECONDS
  return `${expires}.${sign(expires, password)}`
}

export function isSessionValid(token, passwords, now = Date.now()) {
  const match = /^(\d{1,12})\.([\w-]{43})$/.exec(token || '')
  if (!match || Number(match[1]) * 1000 <= now) return false
  const given = Buffer.from(match[2])
  return passwords.some((password) => crypto.timingSafeEqual(given, Buffer.from(sign(match[1], password))))
}

// A pass travels by itself, so it only counts on a request this site's own
// pages made. SameSite=Strict on the cookie says the same thing; this is the
// second lock.
export function isFromThisSite(headers) {
  const site = headers.get('sec-fetch-site')
  if (site) return site === 'same-origin'
  const origin = headers.get('origin')
  if (!origin) return true
  try {
    return new URL(origin).host === headers.get('host')
  } catch {
    return false
  }
}

export function sessionFrom(headers) {
  for (const part of (headers.get('cookie') || '').split(';')) {
    const [name, value] = part.trim().split('=')
    if (name === SESSION_COOKIE) return value
  }
  return ''
}
