// Where the congress companion app lives, and whether it is actually
// downloadable there yet. The app ships for iPhone only; there is no Google
// Play listing, so Android visitors are pointed at the website instead.
//
// The printed QR codes (print/app-qr.svg) point at /app, never at a store,
// so the same code keeps working while the app is still in review and after
// it ships. Flip `live` when the App Store listing goes public; nothing
// printed needs to change.
export const APP_STORE_ID = '6798294978'

export const STORES = {
  ios: {
    label: 'App Store',
    url: `https://apps.apple.com/app/id${APP_STORE_ID}`,
    // Sep 16 2026: 0.1.1 is on the App Store ("Ready for Distribution"), so
    // scanners go straight there. The attendee emails' QR points at /app.
    live: true,
  },
}

// 'ios' | 'android' | null, from a User-Agent header. iPadOS 13+ reports
// itself as a Mac, which is fine: an iPad user on a desktop-looking page still
// gets the App Store badge.
export function platformFromUserAgent(userAgent = '') {
  const ua = String(userAgent)
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  return null
}

// The store URL a scanner should be sent straight to, or null when the page
// itself should be shown (desktop, Android, or a store that is not live yet).
export function redirectTargetFor(userAgent) {
  const platform = platformFromUserAgent(userAgent)
  const store = platform ? STORES[platform] : null
  return store?.live ? store.url : null
}
