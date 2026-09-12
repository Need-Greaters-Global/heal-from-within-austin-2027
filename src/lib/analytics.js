'use client'

// GA4 and LinkedIn conversion events.
//
// Until this existed the property recorded page_view, scroll and click and
// nothing else — GA4 could see all the traffic to /register and not one
// registration, because a successful payment never changes the URL (the form
// uses stripe.confirmPayment with redirect: 'if_required' and swaps itself for
// the success panel in place), so there was not even a thank-you pageview to
// count.
//
// That same fact is a trap for LinkedIn specifically. Campaign Manager offers
// to define a conversion by URL — "page visited contains /success" — and that
// is the route almost everyone takes. On this site it would record zero
// conversions forever, because the URL never changes. The conversion has to be
// fired here, in code, next to the GA4 event. Set it up in Campaign Manager as
// an event-specific conversion, not a URL-based one.
//
// The trap has bait: /register/success really does exist as a route. It is a
// leftover from the old Stripe Checkout redirect flow, it expects a session_id
// query parameter, nothing in the app links to it any more, and it is excluded
// from both robots.js and sitemap.js. Seeing it in the route list and building
// a URL rule around it is the specific mistake to avoid.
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

  trackLinkedInRegistration()
}

// The LinkedIn half of the same moment.
//
// Kept in this file, and called from trackPurchase rather than from the two
// call sites in the register form, so the two conversions can never drift
// apart: any future path that counts as a registration for GA4 counts as one
// for LinkedIn automatically.
//
// `lintrk` may be absent for two ordinary reasons and neither is an error: the
// partner id is unset (local, preview), or the visitor declined marketing
// cookies, in which case there is deliberately no tag on the page. The stub
// queue in LinkedInInsight covers the third case, where the tag is mounting
// and the library has not landed yet.
function trackLinkedInRegistration() {
  const conversionId = process.env.NEXT_PUBLIC_LINKEDIN_CONVERSION_ID
  if (!conversionId) return
  if (typeof window === 'undefined' || typeof window.lintrk !== 'function') return

  try {
    window.lintrk('track', { conversion_id: Number(conversionId) })
  } catch (err) {
    console.error('LinkedIn conversion failed (registration is unaffected):', err)
  }
}
