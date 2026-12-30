// Stops password guessing. Only WRONG passwords are counted, so somebody who
// is signed in can reload the panel as often as they like. Once an address has
// used up its wrong ones it is refused before the password is looked at: if the
// right one still got through, a guesser would only have to keep going.
//
// The count lives in this server's memory. It starts again when the site is
// published, and two servers running at once each keep their own.
const MAX_ADDRESSES = 5000

export function guessGuard({ interval = 15 * 60000, limit = 10, now = Date.now } = {}) {
  const wrong = new Map()

  const recent = (ip) => (wrong.get(ip) || []).filter((at) => now() - at < interval)

  // Returns 'ok', 'wrong' or 'locked'. `offered` is what was sent, if anything:
  // a request with no password at all is not a guess.
  return function judge(ip, offered, isRight) {
    const before = recent(ip)
    if (before.length >= limit) return 'locked'
    if (!offered) return 'wrong'
    if (isRight()) return 'ok'

    if (!wrong.has(ip) && wrong.size >= MAX_ADDRESSES) {
      for (const key of wrong.keys()) if (recent(key).length === 0) wrong.delete(key)
      // Still full: the oldest address makes room.
      if (wrong.size >= MAX_ADDRESSES) wrong.delete(wrong.keys().next().value)
    }
    wrong.set(ip, [...before, now()])
    return 'wrong'
  }
}

export const LOCKED_MESSAGE = 'Too many wrong passwords. Wait 15 minutes, then try again.'

// The answer to send back, or null when the caller may pass.
export function refusal(verdict) {
  if (verdict === 'ok') return null
  return verdict === 'locked'
    ? Response.json({ error: LOCKED_MESSAGE }, { status: 429, headers: { 'Retry-After': '900' } })
    : Response.json({ error: 'Unauthorized' }, { status: 401 })
}
