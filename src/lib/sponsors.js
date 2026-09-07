// Sponsor, partner and speaker short links: /s/<slug>.
//
// A sponsor needs one short thing to put on a slide, a booth banner, an email
// signature or a QR code. A speaker needs one short thing to put in a LinkedIn
// post. The tagged destination below is 140 characters and nobody is printing
// or posting that. The indirection also means the tags, and the
// destination, stay editable AFTER the link has been published, which is the
// whole reason not to simply hand out the long URL.
//
// The discount codes here already exist in the InviteCode table — they are not
// created by this file and nothing here grants a discount. This is a routing
// table; the code is validated server-side at checkout like any other, so a
// typo in this file yields a link that does not discount, never a free ticket.

// Shared by every sponsor link, so a report can select the whole programme with
// `utm_medium = sponsor` regardless of which partner sent the visitor.
export const SPONSOR_MEDIUM = 'sponsor'
export const SPONSOR_CAMPAIGN = 'pepmed2026'

// The faculty channel is tagged separately from the sponsor programme, because
// they are two different questions. `utm_medium = speaker` asks what thirteen
// clinicians posting to their own followers was worth; `utm_medium = sponsor`
// asks what the partners were worth. Pooling them would make the one play this
// campaign is betting the Day 2 target on permanently unreadable.
export const SPEAKER_MEDIUM = 'speaker'
export const SPEAKER_CAMPAIGN = 'day2-2026'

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

// The thirteen Day 2 speakers, keyed by the slug that appears in their link.
//
// Surname alone, because these get typed and read aloud. `cook` is Matt Cook;
// Geoff Cook is also on the Day 1 roster, so if he ever needs a link he takes
// `geoffcook` and this one does not move. A slug that has been published in
// somebody's LinkedIn post cannot be reassigned later.
//
// The label is not used by the redirect. It is here so that this file, and not
// a spreadsheet somewhere, is the thing that says who `jazayeri` is.
const SPEAKER_NAMES = {
  albert: 'Dr. Pradeep Albert, MD',
  bakri: 'Dr. Abud Bakri, MD',
  cook: 'Dr. Matt Cook, MD, FAARM, ABAARM',
  duque: 'Dr. Marisol Duque, MD',
  husain: 'Abid Husain, MD, FACC, ABAARM, FSSRP',
  jazayeri: 'Dr. Reza Jazayeri, MD',
  kaplan: 'Emily Kaplan',
  lavalle: 'James LaValle, R.Ph., CCN',
  morse: 'Dr. Jesse A. Morse, MD, MBA, CAQSM',
  murphy: 'Dr. Steven A.R. Murphy, MD',
  noorian: 'Shaun Noorian',
  rosebush: 'Lee Rosebush, PharmD, JD',
  yurth: 'Elizabeth F. Yurth, MD, ABPMR, ABAARM, FAARM',
}

// Every speaker link is `code: null`, deliberately.
//
// A speaker is not a discount. Attaching a percent-off code to thirteen links
// would also spread a live problem across the whole faculty: the partner codes
// carry no tier restriction, so a visitor arriving on one and choosing Day 2
// Only pays $150 instead of $200. These links carry attribution and nothing
// else, and the $200 the art advertises is the $200 that gets charged.
export const SPEAKER_LINKS = Object.fromEntries(
  Object.entries(SPEAKER_NAMES).map(([slug, label]) => [
    slug,
    {
      code: null,
      source: slug,
      medium: SPEAKER_MEDIUM,
      campaign: SPEAKER_CAMPAIGN,
      content: `${slug}-2026`,
      label,
    },
  ])
)

// One namespace, because one route serves both. Sponsors are spread last so a
// slug that somehow existed in both tables resolves to the sponsor, the side
// that carries a discount, and therefore the side where being wrong costs
// money rather than a report row. There are no collisions today.
const SHORT_LINKS = { ...SPEAKER_LINKS, ...SPONSOR_LINKS }

// Where an unrecognised slug lands. A misprinted or mistyped link must never
// dead-end a real prospect on a 404, so it goes to registration untagged by
// sponsor but still labelled, which makes the misfire visible in GA4 instead of
// silently indistinguishable from organic traffic.
//
// A speaker slug that has not been deployed yet lands here too, and that is the
// one failure worth watching for: thirteen links handed out before this file
// ships would all report as this single row.
export const UNKNOWN_SPONSOR = {
  code: null,
  source: 'sponsorlink',
  content: 'unknown',
}

export function resolveSponsor(slug) {
  if (typeof slug !== 'string') return UNKNOWN_SPONSOR
  return SHORT_LINKS[slug.trim().toLowerCase()] || UNKNOWN_SPONSOR
}

// The tagged registration URL a short link points at.
//
// utm_id duplicates utm_content deliberately: Google recommends sending it
// alongside source/medium/campaign, and it populates a campaign-ID dimension
// that reports more reliably in GA4 than manual ad content alone.
//
// Medium and campaign fall back to the sponsor values, so the two sponsor rows
// above stay exactly as they were published in August and a speaker row states
// its own.
export function sponsorDestination(sponsor, origin) {
  const params = new URLSearchParams()
  if (sponsor.code) params.set('code', sponsor.code)
  params.set('utm_source', sponsor.source)
  params.set('utm_medium', sponsor.medium || SPONSOR_MEDIUM)
  params.set('utm_campaign', sponsor.campaign || SPONSOR_CAMPAIGN)
  params.set('utm_content', sponsor.content)
  params.set('utm_id', sponsor.content)

  return `${origin}/register?${params.toString()}`
}
