import crypto from 'crypto'

export function safeEqual(a, b) {
  const ab = Buffer.from(String(a))
  const bb = Buffer.from(String(b))
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb)
}

// Accepts either ADMIN_PASSWORD (short, human-friendly) or ADMIN_SECRET
// (the original long token) as the Bearer credential. Either one works, so the
// long secret keeps functioning while a friendlier password can be added.
export function isAdminAuthorized(request) {
  const header = request.headers.get('authorization') || ''
  const provided = header.startsWith('Bearer ') ? header.slice(7) : header
  if (!provided) return false

  return [process.env.ADMIN_PASSWORD, process.env.ADMIN_SECRET]
    .filter(Boolean)
    .some((expected) => safeEqual(provided, expected))
}
