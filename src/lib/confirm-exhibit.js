// Marking an Exhibit Sponsorship paid — the single path used by BOTH the
// browser callback (/api/sponsors/exhibit/confirm) and the Stripe webhook,
// mirroring src/lib/confirm-registration.js.
//
// One payment covers a SponsorInquiry row and TWO attendee Registration rows,
// so the generic confirmPaidRegistration (which finds one row by its
// stripeSessionId) cannot cover this: the registration ids travel in the
// PaymentIntent metadata instead.

import { prisma } from '@/lib/prisma'
import { sendRegistrationEmails } from '@/lib/emails/registration'
import { sendEmail, EMAIL_FROM, ADMIN_TO } from '@/lib/resend'
import { formatPrice } from '@/lib/tickets'

export async function confirmExhibitSponsorship(paymentIntent) {
  const { sponsorInquiryId, registrationIds } = paymentIntent.metadata || {}
  if (!sponsorInquiryId || !registrationIds) {
    return { ok: false, reason: 'not-exhibit' }
  }

  // Flip the inquiry to paid. updateMany with a status guard is a
  // compare-and-swap: exactly one of the webhook and the browser callback
  // gets count 1 and owns the admin notification.
  const claim = await prisma.sponsorInquiry.updateMany({
    where: { id: sponsorInquiryId, status: { not: 'paid' } },
    data: { status: 'paid' },
  })

  // Each attendee registration flips to paid and sends its own confirmation.
  // sendRegistrationEmails double-send protection rides on the same
  // confirmationSentAt CAS the ticket flow uses.
  for (const id of registrationIds.split(',')) {
    const registration = await prisma.registration.findUnique({ where: { id } })
    if (!registration) continue

    if (registration.paymentStatus !== 'paid') {
      await prisma.registration.update({
        where: { id },
        data: { paymentStatus: 'paid' },
      })
    }

    const emailClaim = await prisma.registration.updateMany({
      where: { id, confirmationSentAt: null },
      data: { confirmationSentAt: new Date() },
    })
    if (emailClaim.count !== 1) continue

    try {
      await sendRegistrationEmails({ ...registration, paymentStatus: 'paid' })
    } catch (error) {
      // Release the claim so the next webhook retry sends it.
      await prisma.registration.update({
        where: { id },
        data: { confirmationSentAt: null },
      })
      throw error
    }
  }

  if (claim.count === 1) {
    const inquiry = await prisma.sponsorInquiry.findUnique({ where: { id: sponsorInquiryId } })
    await sendEmail({
      from: EMAIL_FROM,
      to: ADMIN_TO,
      subject: `Exhibit Sponsorship Paid: ${inquiry?.companyName || 'Unknown company'} (${formatPrice(paymentIntent.amount)})`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; padding: 20px;">
          <h2 style="font-size: 18px; margin-bottom: 16px;">Exhibit Sponsorship Paid</h2>
          <p><strong>Company:</strong> ${inquiry?.companyName || '—'}</p>
          <p><strong>Contact:</strong> ${inquiry?.contactName || '—'} (${inquiry?.email || '—'})</p>
          <p><strong>Amount:</strong> ${formatPrice(paymentIntent.amount, true)}</p>
          <p><strong>Included attendees:</strong> registered under the Exhibit Sponsor ticket type — see /admin.</p>
        </div>
      `,
    })
  }

  return { ok: true }
}
