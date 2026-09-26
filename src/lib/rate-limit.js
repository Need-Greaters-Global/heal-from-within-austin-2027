// Each limiter keeps its own buckets. They used to share one module-level
// Map keyed by IP, so every limited endpoint drew down every other limiter's
// allowance for that address: a dozen bad team-portal passwords locked the
// admin login, and three mixed requests in five minutes tripped the contact
// form's 3-per-5-minute limit. Found Sep 11 2026 by the browser suite.
export function rateLimit({ interval = 60000, limit = 10 } = {}) {
  const requests = new Map()

  return function check(ip) {
    const now = Date.now()
    const key = ip || 'unknown'

    if (!requests.has(key)) {
      requests.set(key, [])
    }

    const timestamps = requests.get(key).filter((t) => now - t < interval)
    timestamps.push(now)
    requests.set(key, timestamps)

    if (timestamps.length > limit) {
      return { success: false, remaining: 0 }
    }

    return { success: true, remaining: limit - timestamps.length }
  }
}

// Each limiter owns its own bucket, so a chatty endpoint can't starve a
// critical one. They used to share `apiLimiter`: NPI type-ahead lookups and
// checkout competed for the same 10/min, and a clinician correcting their NPI
// a few times could lock themselves out of paying.
export const apiLimiter = rateLimit({ interval: 60000, limit: 10 })

// Buckets are keyed by IP, and a whole clinic or hospital sits behind one NAT
// address — so these are sized for "several people in one office registering
// at once", not for one person. Checkout is the revenue path: err high.
export const checkoutLimiter = rateLimit({ interval: 60000, limit: 30 })
export const npiLimiter = rateLimit({ interval: 60000, limit: 30 })

export const authLimiter = rateLimit({ interval: 60000, limit: 5 })

// Complimentary registration — typed invitation codes and invitation links.
// An invitation link is forwarded around one building and claimed by dozens of
// colleagues who all leave through the same congressional NAT address, so the
// 10/min general bucket would lock a whole office out of a 50-seat link within
// the first minute. Nothing here is a payment, and the seat count is capped by
// the link itself, so the cost of erring high is small.
export const compRegisterLimiter = rateLimit({ interval: 60000, limit: 30 })

// Invitation codes are 12 characters from a 30-character alphabet — about
// 5×10^17 combinations, so guessing is not the threat and a tight limit only
// punishes a guest retyping the code off a printed invitation. Still capped,
// and still its own bucket so two colleagues behind one office IP don't lock
// each other out.
export const inviteLimiter = rateLimit({ interval: 60000, limit: 20 })
// Keyed on ip+email by the contact route: the conference app's in-app form
// puts every attendee on the venue's single NAT address, so a pure-IP bucket
// of 3 would lock the whole hall out after three messages. The ip-only
// companion bucket below still caps how fast one address can rotate emails.
export const contactLimiter = rateLimit({ interval: 300000, limit: 3 })
export const contactIpLimiter = rateLimit({ interval: 300000, limit: 60 })

// Wellness Lounge bookings: one attendee books once or twice, but a venue
// full of phones shares an address — same reasoning as compRegisterLimiter.
export const loungeLimiter = rateLimit({ interval: 60000, limit: 30 })

// Pop-up shop checkout: one buyer pays once, but the conference app puts the
// whole hall behind one NAT address — same reasoning as checkoutLimiter.
export const merchLimiter = rateLimit({ interval: 60000, limit: 30 })

// Wrong passwords on the Wellness Lounge team list. Its own bucket, separate
// from authLimiter: that one is spent by every /api/admin load, and the whole
// clinical team sits behind the venue's one address — one clinician's typo
// must not lock the organisers out of the dashboard, or the reverse.
export const loungeTeamLimiter = rateLimit({ interval: 60000, limit: 10 })

// "Get notified" signups for the next congress. Its own bucket so it cannot
// spend the contact form's allowance; generous because a signup is one row and
// a clinic or hospital shares one address.
export const notifyLimiter = rateLimit({ interval: 300000, limit: 20 })
