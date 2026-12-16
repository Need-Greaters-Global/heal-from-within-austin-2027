import Stripe from 'stripe'

// Built on first use, not at import, for the same reason as the Resend client
// in ./resend.js.
//
// `new Stripe(undefined)` throws "Neither apiKey nor config.authenticator
// provided". Nine API routes import this at the top of the file, so with no
// STRIPE_SECRET_KEY in the environment the throw happened while those modules
// were being loaded: `next build` could not even collect page data for
// /api/checkout and the whole build failed.
//
// That matters here because Austin has no Stripe account of its own yet, and
// must not borrow the first conference's keys. Deferring the construction lets
// the site build and deploy with nothing but the pages it actually serves; the
// money routes then fail per request, inside their own error handling, which
// is where a missing key belongs.
let client = null

function getClient() {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY
    if (!key) throw new Error('STRIPE_SECRET_KEY is not set, so Stripe cannot be called.')
    client = new Stripe(key)
  }
  return client
}

// Kept as a value export because every caller reaches into it
// (stripe.checkout.sessions.create, stripe.webhooks.constructEvent, ...).
// Each property read builds the client if it has to.
export const stripe = new Proxy(
  {},
  {
    get(_target, property) {
      return getClient()[property]
    },
  },
)
