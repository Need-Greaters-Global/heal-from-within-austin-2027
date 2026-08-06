const requests = new Map()

export function rateLimit({ interval = 60000, limit = 10 } = {}) {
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
export const contactLimiter = rateLimit({ interval: 300000, limit: 3 })
