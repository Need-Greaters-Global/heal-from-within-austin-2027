import crypto from 'crypto'
import { isFromThisSite, isSessionValid, sessionFrom } from './admin-session.js'

export function safeEqual(a, b) {
  const ab = Buffer.from(String(a))
  const bb = Buffer.from(String(b))
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb)
}

// ADMIN_PASSWORD (short, human-friendly) or ADMIN_SECRET (the original long
// token). Either one works.
const passwords = () => [process.env.ADMIN_PASSWORD, process.env.ADMIN_SECRET].filter(Boolean)

// What was typed, or '' when the request carries none. The panel's own requests
// send an empty "Bearer": they go by the pass in the cookie.
export function offeredPassword(request) {
  const header = request.headers.get('authorization') || ''
  return header.replace(/^Bearer(\s+|$)/, '')
}

// The configured password that was offered, or null.
export function matchedPassword(request) {
  const offered = offeredPassword(request)
  if (!offered) return null
  return passwords().find((expected) => safeEqual(offered, expected)) ?? null
}

export function hasAdminSession(request) {
  return isFromThisSite(request.headers) && isSessionValid(sessionFrom(request.headers), passwords())
}

// Signed in, or carrying the password itself.
export function isAdminAuthorized(request) {
  return hasAdminSession(request) || matchedPassword(request) !== null
}
