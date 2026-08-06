// Which Registration.paymentStatus values count as a real, finished
// registration — as opposed to a draft row left behind by an attempt that never
// got paid for.
//
// /api/checkout writes its row before Stripe confirms the card, so a declined
// card, an incomplete card field, or a closed tab all leave a `pending` row
// with the registrant's email on it. Because email is unique, treating those
// rows as duplicates locks the person out of registering at all. They are
// drafts: overwrite them freely. Only these statuses are duplicates.

export const SETTLED_STATUSES = ['paid', 'comp']

export function isSettled(paymentStatus) {
  return SETTLED_STATUSES.includes(paymentStatus)
}
