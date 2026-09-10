// Where the congress companion app lives in each store, and whether it is
// actually downloadable there yet.
//
// The printed QR codes (print/app-qr.svg) point at /app, never at a store,
// so the same code keeps working while the app is still in review and after
// it ships on both platforms. Flip the `live` flags when a store listing goes
// public; nothing printed needs to change.
export const APP_STORE_ID = '6798294978'

export const STORES = {
  ios: {
    label: 'App Store',
    url: `https://apps.apple.com/app/id${APP_STORE_ID}`,
    live: false,
  },
  android: {
    label: 'Google Play',
    url: 'https://play.google.com/store/apps/details?id=org.aapm.congress',
    live: false,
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
// itself should be shown (desktop, or a store that is not live yet).
export function redirectTargetFor(userAgent) {
  const platform = platformFromUserAgent(userAgent)
  const store = platform ? STORES[platform] : null
  return store?.live ? store.url : null
}
