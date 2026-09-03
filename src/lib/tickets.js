// Registration ticket catalog — single source of truth for pricing.
// Imported by both server routes (authoritative amount) and the client
// register page (display). NEVER trust a client-supplied amount: always
// resolve the price from this catalog on the server.
//
// Source: client registration table, Jul 31 2026 (supersedes the Devon
// Hinojosa / DH Events punch list of Jul 8 2026 and the 2026 Sponsorship
// Prospectus registration table, p.08). Early-rate step-ups for Government
// and Student added per Sara Totri, Aug 1 2026 (+$100 on every tier).

// Early Bird closes end of Aug 10, 2026 → first invalid instant is Aug 11 00:00.
// Month is 0-indexed (7 = August).
export const EARLY_BIRD_DEADLINE = Date.UTC(2026, 7, 11, 0, 0, 0)

// Shown in the per-tier early-rate note.
export const EARLY_BIRD_LABEL = 'Aug 10'

// Every self-serve tier is on sale all year and simply steps up from
// `earlyBirdAmount` to `amount` once the Early Bird window closes — no tier
// disappears from checkout on Aug 11.
export const TICKETS = [
  {
    id: 'general',
    label: 'General Admission',
    amount: 100000,
    earlyBirdAmount: 75000,
    eligibility: 'Full conference access, all sessions',
    // `note` carries the eligibility requirement only; the price/deadline
    // sentence is derived by priceNote() so it self-updates after Aug 10.
    note: null,
    purchasable: true,
  },
  {
    id: 'medical',
    label: 'Medical Professional',
    amount: 75000,
    earlyBirdAmount: 65000,
    eligibility: 'Credentialed physicians, NPs, PAs',
    note: 'NPI required',
    purchasable: true,
  },
  {
    id: 'government',
    label: 'Government / Policy',
    amount: 50000,
    earlyBirdAmount: 40000,
    eligibility: 'Government officials and staff',
    note: 'Government email required',
    purchasable: true,
  },
  {
    id: 'student',
    label: 'Student / Trainee',
    amount: 25000,
    earlyBirdAmount: 15000,
    eligibility: 'Medical students and residents',
    note: '.edu email required',
    purchasable: true,
  },
  // Single-day pass for Friday only (Sara Totri, iMessage, Sep 3 2026:
  // "a Day 2 Only ticket option for $200 on the registration page"). Flat
  // price, no early-bird step — it was created after Aug 10. Day one has no
  // equivalent: Thursday's policy programme is the reason people buy the
  // two-day ticket. `access` is what the confirmation email and badge print,
  // so a Friday-only guest never reads as a two-day attendee at Thursday's door.
  {
    id: 'day-two',
    label: 'Day 2 Only',
    amount: 20000,
    eligibility: 'Friday sessions only — no Thursday access',
    note: 'Friday, Sep 18 only',
    access: 'Day Two only — Friday, September 18',
    purchasable: true,
  },
  {
    id: 'special-invite',
    label: 'Special Invite',
    amount: 0,
    eligibility: 'Personally invited guests',
    note: 'Invitation code required',
    access: 'Both days — September 17–18',
    // Never listed or selectable in the normal checkout — unlocked only by a
    // valid code, which is checked server-side against SPECIAL_INVITE_CODE.
    purchasable: false,
    inviteOnly: true,
  },
  // Comped seats for invited government and policy staff, who by law can
  // neither buy a ticket nor accept a discount (Sara Totri, Aug 21 2026).
  // Reachable only through an invitation link — see src/lib/invite-link.js.
  //
  // One tier per day-scope, rather than one tier with a "days" setting, because
  // the scope has to survive on the registration row itself: the badge, the
  // check-in desk and the CSV export all read ticketType, and a guest comped
  // for Friday must not read as a two-day attendee at Thursday's door. Which
  // one a link hands out is a dropdown in /admin, so the answer can change
  // after the link has been sent.
  {
    id: 'gov-day-one',
    label: 'Government Guest — Day One',
    amount: 0,
    eligibility: 'Invited government and policy staff',
    note: 'Government email required',
    access: 'Day One only — Thursday, September 17',
    purchasable: false,
    inviteOnly: true,
  },
  {
    id: 'gov-day-two',
    label: 'Government Guest — Day Two',
    amount: 0,
    eligibility: 'Invited government and policy staff',
    note: 'Government email required',
    access: 'Day Two only — Friday, September 18',
    purchasable: false,
    inviteOnly: true,
  },
  {
    id: 'gov-full',
    label: 'Government Guest — Both Days',
    amount: 0,
    eligibility: 'Invited government and policy staff',
    note: 'Government email required',
    access: 'Both days — September 17–18',
    purchasable: false,
    inviteOnly: true,
  },
  // The two attendee passes included with a paid Exhibit Sponsorship (Sara,
  // Aug 25 2026 — "$3,500 ... they will get 2 tickets"). The sponsorship is
  // charged through /api/sponsors/exhibit, never through the ticket checkout,
  // so the tier itself is worth $0 and not purchasable — it exists so the
  // badge, check-in desk and CSV export can tell these rows apart.
  {
    id: 'exhibit-sponsor',
    label: 'Exhibit Sponsor',
    amount: 0,
    eligibility: 'Included with Exhibit Sponsorship',
    access: 'Both days — September 17–18',
    purchasable: false,
    inviteOnly: false,
  },
]

// Exhibit Sponsorship price in cents — resolved server-side only, like every
// other price in this file.
export const EXHIBIT_SPONSORSHIP_AMOUNT = 350000

export function getTicket(id) {
  return TICKETS.find((t) => t.id === id) || null
}

export function isEarlyBirdOpen(now = Date.now()) {
  return now < EARLY_BIRD_DEADLINE
}

// Price a ticket costs right now. Tiers carrying `earlyBirdAmount` step up
// once the Early Bird window closes.
export function currentAmount(ticket, now = Date.now()) {
  if (!ticket || ticket.amount == null) return null
  if (ticket.earlyBirdAmount != null && isEarlyBirdOpen(now)) {
    return ticket.earlyBirdAmount
  }
  return ticket.amount
}

// "$750 through Aug 10, then $1,000" while the early window is open; null
// afterwards, when the standard price is simply the price.
export function priceNote(ticket, now = Date.now()) {
  if (!ticket || ticket.earlyBirdAmount == null) return null
  if (!isEarlyBirdOpen(now)) return null
  return `${formatPrice(ticket.earlyBirdAmount)} through ${EARLY_BIRD_LABEL}, then ${formatPrice(ticket.amount)}`
}

// The full one-line note under a tier: early-rate sentence + requirement.
export function ticketNote(ticket, now = Date.now()) {
  const parts = [priceNote(ticket, now), ticket?.note].filter(Boolean)
  return parts.length ? parts.join(' · ') : null
}

// Authoritative price resolution for the server. Returns the amount in cents,
// or null if the ticket cannot be purchased right now (unknown id, or not
// self-serve).
export function resolveAmount(id, now = Date.now()) {
  const ticket = getTicket(id)
  if (!ticket || !ticket.purchasable || ticket.amount == null) return null
  return currentAmount(ticket, now)
}

// Price after a percent-off discount code, in cents. Shared by the server
// (authoritative charge in /api/checkout) and the client (displayed total), so
// the number on the button is always the number on the card. Rounded to the
// cent; null percentOff passes the price through untouched.
export function discountedAmount(cents, percentOff) {
  if (cents == null) return null
  if (percentOff == null) return cents
  return Math.round((cents * (100 - percentOff)) / 100)
}

// Tickets a visitor can actually select in the checkout right now.
export function purchasableTickets() {
  return TICKETS.filter((t) => t.purchasable)
}

// Comped tiers, for the invitation-link picker in /admin. Never sold, never
// listed on the register page.
export function inviteOnlyTickets() {
  return TICKETS.filter((t) => t.inviteOnly)
}

// True only for a tier an invitation may comp. Guards the link routes against
// a ticketType that would otherwise seat someone in a paid tier for nothing.
export function isInviteOnlyTicket(id) {
  return Boolean(getTicket(id)?.inviteOnly)
}

// Lowest and highest price on sale right now, for the homepage range.
export function priceRange(now = Date.now()) {
  const amounts = purchasableTickets().map((t) => currentAmount(t, now))
  return { min: Math.min(...amounts), max: Math.max(...amounts) }
}

// "$1,000" (whole dollars) for tables; withCents → "$1,000.00" for totals.
export function formatPrice(cents, withCents = false) {
  if (cents == null) return null
  return `$${(cents / 100).toLocaleString('en-US', {
    minimumFractionDigits: withCents ? 2 : 0,
    maximumFractionDigits: withCents ? 2 : 0,
  })}`
}
