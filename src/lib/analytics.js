'use client'

// GA4 conversion events.
//
// Until this existed the property recorded page_view, scroll and click and
// nothing else — GA4 could see all the traffic to /register and not one
// registration, because a successful payment never changes the URL (the form
// uses stripe.confirmPayment with redirect: 'if_required' and swaps itself for
// the success panel in place), so there was not even a thank-you pageview to
// count.
//
// Deliberately no name, email, NPI or organisation. Sending personal data to
// Google Analytics violates their terms, and none of it is needed to answer
// "which channel produced registrations".

// GA4's purchase count will always come in UNDER the database count, and that
// is expected, not a bug. Consent Mode v2 denies analytics storage until the
// visitor accepts the cookie banner, so registrations by anyone who declined or
// ignored it are never transmitted. Postgres is the system of record; this is
// the channel-mix picture around it. Do not reconcile the two.
export function trackPurchase({ registrationId, amountCents, ticketId, ticketLabel, coupon }) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return

  const value = (amountCents || 0) / 100

  // Analytics must never break a registration that has already been paid for.
  try {
    window.gtag('event', 'purchase', {
      transaction_id: registrationId,
      value,
      currency: 'USD',
      // A comped registration is a purchase worth 0, not a missing event:
      // counting it keeps the conversion total honest while leaving revenue
      // correct.
      ...(coupon ? { coupon } : {}),
      items: [{
        item_id: ticketId,
        item_name: ticketLabel,
        price: value,
        quantity: 1,
      }],
    })
  } catch (err) {
    console.error('GA4 purchase event failed (registration is unaffected):', err)
  }
}
