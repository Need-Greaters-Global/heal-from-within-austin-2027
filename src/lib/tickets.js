// Registration ticket catalog: the single source of truth for pricing.
// Imported by both the server (authoritative amount) and the pages (display).
// NEVER trust a client-supplied amount: always resolve the price from here.
//
// PRICES ARE NOT SET. The four tiers are the first conference's, carried over
// as a starting point; Sara has not confirmed which ones Austin sells or for
// how much. To put one on sale, write its `amount` in cents. A tier with no
// amount is not shown and cannot be bought, and while none has one the switch
// in /admin refuses to open registration (src/lib/registration-readiness.js).

// The first instant the early price no longer applies, as a UTC timestamp, and
// how that date is written on the page. Austin is on UTC-5 from mid-March and
// UTC-6 before that. null: no early price, whatever the tiers say.
export const EARLY_BIRD_DEADLINE = null
export const EARLY_BIRD_LABEL = null

// `earlyBirdAmount` is optional and applies until EARLY_BIRD_DEADLINE. `note`
// carries the eligibility requirement only; the early price is written by
// ticketNote(). What each tier has to prove is in src/lib/verification.js.
export const TICKETS = [
  {
    id: 'general',
    label: 'General Admission',
    amount: null,
    eligibility: 'Both days, all sessions',
    note: null,
    purchasable: true,
  },
  {
    id: 'medical',
    label: 'Medical Professional',
    amount: null,
    eligibility: 'Physicians, NPs and PAs',
    note: 'NPI required',
    purchasable: true,
  },
  {
    id: 'government',
    label: 'Government and Policy',
    amount: null,
    eligibility: 'Government officials and staff',
    note: 'Government email required',
    purchasable: true,
  },
  {
    id: 'student',
    label: 'Student and Trainee',
    amount: null,
    eligibility: 'Medical students and residents',
    note: '.edu email required',
    purchasable: true,
  },
  {
    id: 'special-invite',
    label: 'Special Invite',
    amount: 0,
    eligibility: 'Personally invited guests',
    note: 'Invitation code required',
    access: 'Both days, April 19 and 20',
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
  // for day two must not read as a two-day attendee on day one. Which
  // one a link hands out is a dropdown in /admin, so the answer can change
  // after the link has been sent.
  {
    id: 'gov-day-one',
    label: 'Government Guest — Day One',
    amount: 0,
    eligibility: 'Invited government and policy staff',
    note: 'Government email required',
    access: 'Day 1 only, Monday, April 19',
    purchasable: false,
    inviteOnly: true,
  },
  {
    id: 'gov-day-two',
    label: 'Government Guest — Day Two',
    amount: 0,
    eligibility: 'Invited government and policy staff',
    note: 'Government email required',
    access: 'Day 2 only, Tuesday, April 20',
    purchasable: false,
    inviteOnly: true,
  },
  {
    id: 'gov-full',
    label: 'Government Guest — Both Days',
    amount: 0,
    eligibility: 'Invited government and policy staff',
    note: 'Government email required',
    access: 'Both days, April 19 and 20',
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
    access: 'Both days, April 19 and 20',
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
  return EARLY_BIRD_DEADLINE != null && now < EARLY_BIRD_DEADLINE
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

// "$750 through January 31, then $1,000" while the early window is open; null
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

// What the registration page lists: the tiers that have a price, each with the
// one it costs right now and the line that goes under it.
export function ticketsOnSale(now = Date.now()) {
  return purchasableTickets()
    .filter((t) => t.amount > 0)
    .map((t) => ({
      id: t.id,
      label: t.label,
      eligibility: t.eligibility,
      note: ticketNote(t, now),
      price: currentAmount(t, now),
    }))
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
  const amounts = ticketsOnSale(now).map((t) => t.price)
  if (amounts.length === 0) return { min: null, max: null }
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
