// What still has to be in place before a ticket can be sold, in words the
// panel can show. Empty means the switch may be turned on.
//
// Kept apart from the database and from process.env so it can be tested.
export function missingForOpening({ tickets, env }) {
  const missing = []
  if (!tickets.some((ticket) => ticket.purchasable && ticket.amount > 0)) {
    missing.push('Ticket types and prices')
  }
  if (!env.STRIPE_SECRET_KEY || !env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
    missing.push('The Stripe account (its two keys)')
  }
  if (!env.STRIPE_WEBHOOK_SECRET) {
    missing.push('The Stripe payment notifications (webhook)')
  }
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    missing.push('Outgoing email, for the confirmations')
  }
  return missing
}
