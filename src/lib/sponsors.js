// Sponsor and partner short links: /s/<slug>.
//
// A sponsor needs one short thing to put on a slide, a booth banner, an email
// signature or a QR code. The tagged destination below is 140 characters and
// nobody is printing that. The indirection also means the tags stay editable
// AFTER a sponsor has published their link, which is the whole reason not to
// simply hand them the long URL.
//
// The discount codes here already exist in the InviteCode table — they are not
// created by this file and nothing here grants a discount. This is a routing
// table; the code is validated server-side at checkout like any other, so a
// typo in this file yields a link that does not discount, never a free ticket.

// Shared by every sponsor link, so a report can select the whole programme with
// `utm_medium = sponsor` regardless of which partner sent the visitor.
export const SPONSOR_MEDIUM = 'sponsor'
export const SPONSOR_CAMPAIGN = 'pepmed2026'

// slug -> { code, source, content }
//
// `source` is the sponsor's name in GA4 and in the utmSource column. `content`
// carries the year so a 2027 congress can reuse the same slug without its
// numbers being pooled with this one.
//
// Adding a partner is a data change: add the row, redeploy, hand them the link.
// The other 17 live partner codes (Empower, IVIM, A4M, ReviveRX, Evexias,
// LECOM, OFA and the rest) can each be given one the same way.
export const SPONSOR_LINKS = {
  vesalius: {
    code: 'VESALIUSPEPMED2026',
    source: 'vesalius',
    content: 'vesalius-2026',
  },
  cellovian: {
    code: 'CELLOVIANXPEPMED',
    source: 'cellovian',
    content: 'cellovian-2026',
  },
}

// Where an unrecognised slug lands. A misprinted or mistyped link must never
// dead-end a real prospect on a 404, so it goes to registration untagged by
// sponsor but still labelled, which makes the misfire visible in GA4 instead of
// silently indistinguishable from organic traffic.
export const UNKNOWN_SPONSOR = {
  code: null,
  source: 'sponsorlink',
  content: 'unknown',
}

export function resolveSponsor(slug) {
  if (typeof slug !== 'string') return UNKNOWN_SPONSOR
  return SPONSOR_LINKS[slug.trim().toLowerCase()] || UNKNOWN_SPONSOR
}

// The tagged registration URL a short link points at.
//
// utm_id duplicates utm_content deliberately: Google recommends sending it
// alongside source/medium/campaign, and it populates a campaign-ID dimension
// that reports more reliably in GA4 than manual ad content alone.
export function sponsorDestination(sponsor, origin) {
  const params = new URLSearchParams()
  if (sponsor.code) params.set('code', sponsor.code)
  params.set('utm_source', sponsor.source)
  params.set('utm_medium', SPONSOR_MEDIUM)
  params.set('utm_campaign', SPONSOR_CAMPAIGN)
  params.set('utm_content', sponsor.content)
  params.set('utm_id', sponsor.content)

  return `${origin}/register?${params.toString()}`
}
