// Marking a registration paid and sending its confirmation — the single path
// used by BOTH the browser callback (/api/registration-confirm) and the Stripe
// webhook, so neither is the only thing standing between a paying attendee and
// their confirmation.
//
// The browser callback fires right after confirmPayment() resolves; if the tab
// is closed or the network drops in that instant it never arrives. The webhook
// used to flip paymentStatus but sent no email, so the attendee was paid, in
// the list, and holding nothing. Both now run the same function.

import { prisma } from '@/lib/prisma'
import { sendRegistrationEmails } from '@/lib/emails/registration'

export async function confirmPaidRegistration(stripeSessionId) {
  const registration = await prisma.registration.findUnique({ where: { stripeSessionId } })

  if (!registration) {
    return { ok: false, reason: 'not-found' }
  }

  if (registration.paymentStatus !== 'paid') {
    await prisma.registration.update({
      where: { id: registration.id },
      data: { paymentStatus: 'paid' },
    })
  }

  // Claim the send. updateMany with a `confirmationSentAt: null` guard is a
  // compare-and-swap: exactly one caller gets count 1, everyone else gets 0 and
  // stays quiet. This is what stops the webhook and the browser both emailing.
  const claim = await prisma.registration.updateMany({
    where: { id: registration.id, confirmationSentAt: null },
    data: { confirmationSentAt: new Date() },
  })

  if (claim.count !== 1) {
    return { ok: true, emailed: false, registration }
  }

  try {
    await sendRegistrationEmails({ ...registration, paymentStatus: 'paid' })
    return { ok: true, emailed: true, registration }
  } catch (error) {
    // Release the claim so the next webhook retry can try again — a stamp left
    // behind on a failed send would silently swallow the confirmation forever.
    await prisma.registration.update({
      where: { id: registration.id },
      data: { confirmationSentAt: null },
    })
    throw error
  }
}
