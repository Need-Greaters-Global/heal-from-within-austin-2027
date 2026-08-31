// First-touch marketing attribution.
//
// The problem this solves: a sponsor sends traffic to the congress site and
// nobody can say afterwards which registrations were theirs. GA4 alone cannot
// answer it — Consent Mode v2 denies storage until the visitor accepts, so a
// meaningful share of sessions are anonymous by design (see
// components/Analytics/GoogleAnalytics.js). Postgres has to hold the truth.
//
// How it works: middleware.js writes the UTM parameters of the visitor's first
// tagged landing into the `pm_src` cookie. The checkout routes read that cookie
// SERVER-SIDE and stamp it onto the Registration row. Reading it server-side
// rather than accepting it in the POST body is deliberate — it keeps the API
// contract unchanged and leaves no way for a client to claim someone else's
// attribution.
//
// First touch, not last: the cookie is written only when absent. A prospect who
// arrives on a Vesalius link, leaves, and comes back a week later via Google
// still counts as Vesalius. That is the question a sponsor is paying to have
// answered.

export const ATTRIBUTION_COOKIE = 'pm_src'

// 90 days: comfortably longer than the gap between the campaign and the
// September congress, so a first touch in August still resolves in September.
export const ATTRIBUTION_MAX_AGE = 60 * 60 * 24 * 90

// UTM values are attacker-controlled — they arrive in a URL anyone can craft.
// Truncating bounds the cookie well under the 4KB browser limit, past which
// browsers silently drop it and every request on the site starts failing in a
// way that would be miserable to debug.
const MAX_VALUE_LENGTH = 100

function clean(value) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim().slice(0, MAX_VALUE_LENGTH)
  return trimmed || null
}

// The UTM parameters of a request, or null if it carries no source. Source is
// the discriminator: a URL with utm_medium but no utm_source is not a tagged
// landing, it is noise.
export function attributionFromParams(searchParams) {
  const utmSource = clean(searchParams.get('utm_source'))
  if (!utmSource) return null

  return {
    utmSource,
    utmMedium: clean(searchParams.get('utm_medium')),
    utmCampaign: clean(searchParams.get('utm_campaign')),
    utmContent: clean(searchParams.get('utm_content')),
    firstTouchAt: new Date().toISOString(),
  }
}

// JSON is not cookie-safe on its own (braces and quotes are not legal in a
// cookie value), so it is percent-encoded on the way in and out.
export function serializeAttribution(attribution) {
  return encodeURIComponent(JSON.stringify(attribution))
}

// Everything a Registration row needs, read from the request's cookie. Always
// returns the full set of keys — an untagged visitor gets nulls, so the caller
// can spread it into a Prisma `data` object unconditionally and a row that once
// carried attribution never silently keeps a stale value on overwrite.
export function readAttribution(request) {
  const empty = {
    utmSource: null,
    utmMedium: null,
    utmCampaign: null,
    utmContent: null,
    firstTouchAt: null,
  }

  const raw = request.cookies.get(ATTRIBUTION_COOKIE)?.value
  if (!raw) return empty

  // A cookie that predates a format change, or one a visitor hand-edited, must
  // never take down a checkout. Attribution is reporting; the sale is not.
  try {
    const parsed = JSON.parse(decodeURIComponent(raw))
    const firstTouch = parsed.firstTouchAt ? new Date(parsed.firstTouchAt) : null

    return {
      utmSource: clean(parsed.utmSource),
      utmMedium: clean(parsed.utmMedium),
      utmCampaign: clean(parsed.utmCampaign),
      utmContent: clean(parsed.utmContent),
      firstTouchAt: firstTouch && !Number.isNaN(firstTouch.getTime()) ? firstTouch : null,
    }
  } catch {
    return empty
  }
}
