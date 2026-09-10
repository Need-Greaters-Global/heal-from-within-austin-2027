// Who may book the Wellness Lounge: registered attendees only.
//
// Sara confirmed this with the user on Sep 10 2026 ("nobody can access that
// wellness registration unless they are registered with the conference,
// correct?" — yes). The page itself stays reachable by link; the gate is the
// email on the booking, which must belong to a settled registration. Matching
// is case-insensitive because the app prefills the Clerk account email and
// people type their address however they like.

import { SETTLED_STATUSES } from './registration-status.js'

export const UNREGISTERED_ERROR =
  'The Wellness Lounge is for registered PepMed 2026 attendees. Please use the email you registered with, or register for the congress first.'

export function registrationQuery(email) {
  return {
    where: {
      email: { equals: String(email ?? '').trim().toLowerCase(), mode: 'insensitive' },
      paymentStatus: { in: SETTLED_STATUSES },
    },
    select: { id: true },
  }
}

export function eligibilityError(registration) {
  return registration ? null : UNREGISTERED_ERROR
}
