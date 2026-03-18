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

export const apiLimiter = rateLimit({ interval: 60000, limit: 10 })
export const authLimiter = rateLimit({ interval: 60000, limit: 5 })
export const contactLimiter = rateLimit({ interval: 300000, limit: 3 })
