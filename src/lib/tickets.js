// Registration ticket catalog — single source of truth for pricing.
// Imported by both server routes (authoritative amount) and the client
// register page (display). NEVER trust a client-supplied amount: always
// resolve the price from this catalog on the server.
//
// Source: Devon Hinojosa (DH Events) punch list, Jul 8 2026 + 2026
// Sponsorship Prospectus, Registration table (p.08).

// Early Bird closes end of Aug 1, 2026 → first invalid instant is Aug 2 00:00.
// Month is 0-indexed (7 = August).
export const EARLY_BIRD_DEADLINE = Date.UTC(2026, 7, 2, 0, 0, 0)

export const TICKETS = [
  {
    id: 'early-bird',
    label: 'Early Bird, General',
    amount: 75000,
    eligibility: 'Full conference access · through Aug 1, 2026',
    note: 'Through Aug 1, 2026',
    purchasable: true,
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
    eligibility: 'Credentialed physicians, NPs, PAs',
    note: 'License required',
    purchasable: true,
  },
  {
    id: 'government',
    label: 'Government / Policy',
    amount: 50000,
    eligibility: 'Government officials and staff',
    note: 'Gov. ID required',
    purchasable: true,
  },
  {
    id: 'student',
    label: 'Student / Trainee',
    amount: 35000,
    eligibility: 'Medical students and residents',
    note: 'Enrollment verification required',
    purchasable: true,
  },
  {
    id: 'exhibit',
    label: 'Exhibit Hall Only',
    amount: 15000,
    eligibility: 'Access to the exhibitor floor',
    note: 'No session access',
    purchasable: true,
  },
  {
    id: 'vip',
    label: 'VIP / Sponsor',
    amount: null,
    eligibility: 'Included with sponsorship packages',
    note: 'See sponsorship tiers',
    purchasable: false,
  },
]

export function getTicket(id) {
  return TICKETS.find((t) => t.id === id) || null
}

export function isEarlyBirdOpen(now = Date.now()) {
  return now < EARLY_BIRD_DEADLINE
}

// Authoritative price resolution for the server. Returns the amount in cents,
// or null if the ticket cannot be purchased right now (unknown id, not
// self-serve, or Early Bird window has closed).
export function resolveAmount(id, now = Date.now()) {
  const ticket = getTicket(id)
  if (!ticket || !ticket.purchasable || ticket.amount == null) return null
  if (ticket.earlyBird && !isEarlyBirdOpen(now)) return null
  return ticket.amount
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
