// PepCheck, AAPM's consumer app, on the App Store, and whether it is public
// there yet. The printed QR codes for PepCheck (print/pepcheck-qr.svg) encode
// /pepcheck on this site, never a store or TestFlight link, because the print
// run happens while the app is still in review and can never be changed.
// Flip `live` to true the day the App Store listing goes public; iPhones that
// scan the code are then sent straight to the store. Flipped 2026-09-16: 1.0.0
// (build 22) was approved and released that evening.
export const PEPCHECK_APP_STORE_ID = '6794359214'

export const PEPCHECK_STORE = {
  label: 'App Store',
  url: `https://apps.apple.com/app/id${PEPCHECK_APP_STORE_ID}`,
  live: true,
}

export function isIphoneUserAgent(userAgent = '') {
  return /iPhone|iPad|iPod/i.test(String(userAgent))
}

// The store URL an iPhone should be sent straight to, or null when the page
// itself should be shown.
export function pepcheckRedirectFor(userAgent) {
  return PEPCHECK_STORE.live && isIphoneUserAgent(userAgent) ? PEPCHECK_STORE.url : null
}
