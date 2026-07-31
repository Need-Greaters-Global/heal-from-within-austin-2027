// Registration ticket catalog — single source of truth for pricing.
// Imported by both server routes (authoritative amount) and the client
// register page (display). NEVER trust a client-supplied amount: always
// resolve the price from this catalog on the server.
//
// Source: client registration table, Jul 31 2026 (supersedes the Devon
// Hinojosa / DH Events punch list of Jul 8 2026 and the 2026 Sponsorship
// Prospectus registration table, p.08).

// Early Bird closes end of Aug 10, 2026 → first invalid instant is Aug 11 00:00.
// Month is 0-indexed (7 = August).
export const EARLY_BIRD_DEADLINE = Date.UTC(2026, 7, 11, 0, 0, 0)

export const TICKETS = [
  {
    id: 'early-bird',
    label: 'Early Bird, General',
    amount: 75000,
    eligibility: 'Full conference access, all sessions',
    note: 'Through Aug 10, 2026',
    purchasable: true,
    // Disappears from checkout once the Early Bird window closes.
    earlyBird: true,
  },
  {
    id: 'general',
    label: 'General Admission',
    amount: 100000,
    eligibility: 'Full conference access, all sessions',
    note: 'Standard rate',
    purchasable: true,
  },
  {
    id: 'medical',
    label: 'Medical Professional',
    amount: 75000,
    // Stays on sale all year; only the price steps up after Aug 10.
    earlyBirdAmount: 65000,
    eligibility: 'Credentialed physicians, NPs, PAs',
    note: '$650 through Aug 10, then $750 · NPI required',
    purchasable: true,
  },
  {
    id: 'government',
    label: 'Government / Policy',
    amount: 40000,
    eligibility: 'Government officials and staff',
    note: 'Government email required',
    purchasable: true,
  },
  {
    id: 'student',
    label: 'Student / Trainee',
    amount: 15000,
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
    // Never listed or selectable in the normal checkout — unlocked only by a
    // valid code, which is checked server-side against SPECIAL_INVITE_CODE.
    purchasable: false,
    inviteOnly: true,
  },
]

export function getTicket(id) {
  return TICKETS.find((t) => t.id === id) || null
}

export function isEarlyBirdOpen(now = Date.now()) {
  return now < EARLY_BIRD_DEADLINE
}

// Price a ticket costs right now. Tiers carrying `earlyBirdAmount` stay on
// sale year-round and simply step up once the Early Bird window closes.
export function currentAmount(ticket, now = Date.now()) {
  if (!ticket || ticket.amount == null) return null
  if (ticket.earlyBirdAmount != null && isEarlyBirdOpen(now)) {
    return ticket.earlyBirdAmount
  }
  return ticket.amount
}

// Authoritative price resolution for the server. Returns the amount in cents,
// or null if the ticket cannot be purchased right now (unknown id, not
// self-serve, or Early Bird window has closed).
export function resolveAmount(id, now = Date.now()) {
  const ticket = getTicket(id)
  if (!ticket || !ticket.purchasable || ticket.amount == null) return null
  if (ticket.earlyBird && !isEarlyBirdOpen(now)) return null
  return currentAmount(ticket, now)
}

// Tickets a visitor can actually select in the checkout right now.
export function purchasableTickets(now = Date.now()) {
  return TICKETS.filter(
    (t) => t.purchasable && !(t.earlyBird && !isEarlyBirdOpen(now))
  )
}

// "$1,000" (whole dollars) for tables; withCents → "$1,000.00" for totals.
export function formatPrice(cents, withCents = false) {
  if (cents == null) return null
  return `$${(cents / 100).toLocaleString('en-US', {
    minimumFractionDigits: withCents ? 2 : 0,
    maximumFractionDigits: withCents ? 2 : 0,
  })}`
}
