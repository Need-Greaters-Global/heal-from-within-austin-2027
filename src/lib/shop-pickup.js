// What the booth sees. Pure: the page and its test share it.
//
// Only paid orders exist for the booth — an unpaid row is a cart somebody
// abandoned, and the booth must never hand goods against one. Matching is by
// the pickup code the attendee reads off their receipt, or by name or email
// when they cannot find the email.

export const PICKUP_FILTERS = [
  { id: 'to-collect', label: 'To collect' },
  { id: 'collected', label: 'Collected' },
  { id: 'all', label: 'All paid' },
]

const norm = (value) => String(value ?? '').trim().toLowerCase()

export function matchesPickupFilter(order, filter) {
  if (order.paymentStatus !== 'paid') return false
  switch (filter) {
    case 'to-collect': return !order.pickedUpAt
    case 'collected': return Boolean(order.pickedUpAt)
    default: return true
  }
}

export function pickupRows(orders, filter, search) {
  const needle = norm(search).replace(/\s+/g, ' ')
  const code = needle.replace(/[\s-]/g, '')
  return (orders || [])
    .filter((o) => matchesPickupFilter(o, filter))
    .filter((o) => !needle
      || (code && norm(o.pickupCode).includes(code))
      || norm(`${o.firstName} ${o.lastName}`).includes(needle)
      || norm(o.email).includes(needle))
}

export function pickupSummary(orders) {
  const paid = (orders || []).filter((o) => o.paymentStatus === 'paid')
  return {
    paid: paid.length,
    collected: paid.filter((o) => o.pickedUpAt).length,
    toCollect: paid.filter((o) => !o.pickedUpAt).length,
  }
}
