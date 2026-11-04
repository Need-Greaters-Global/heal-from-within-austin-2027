// The address a rate limiter may safely key on.
//
// `x-forwarded-for` is whatever the caller put in it plus whatever each proxy
// appended. Reading it from the front, as the contact route used to, hands the
// caller the key to its own bucket: send a different first entry every time
// and every request looks like a new address, so no limit ever binds.
//
// Vercel's edge writes `x-vercel-forwarded-for` and `x-real-ip` itself and
// strips any copy the caller sent, so those are the ones to trust. The
// forwarded chain is the fallback, read from the END, which is the hop the
// nearest proxy observed rather than the one the caller claimed.
const TRUSTED_HEADERS = ['x-vercel-forwarded-for', 'x-real-ip']

function lastHop(value) {
  if (typeof value !== 'string') return ''
  const hops = value.split(',').map((hop) => hop.trim()).filter(Boolean)
  return hops.length > 0 ? hops[hops.length - 1] : ''
}

/**
 * @param {Headers} headers request headers
 * @returns {string} an address, or 'unknown' for one shared fallback bucket
 */
export function clientIp(headers) {
  for (const header of TRUSTED_HEADERS) {
    const found = lastHop(headers?.get?.(header))
    if (found) return found
  }
  return lastHop(headers?.get?.('x-forwarded-for')) || 'unknown'
}
