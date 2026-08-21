// Registration confirmation emails — shared by the paid checkout flow and the
// complimentary "Special Invite" flow so both stay in sync.

import { sendEmail, EMAIL_FROM as FROM, ADMIN_TO } from '@/lib/resend'
import { getTicket, formatPrice } from '@/lib/tickets'

export async function sendRegistrationEmails(registration) {
  const ticket = getTicket(registration.ticketType)
  const ticketLabel = ticket?.label || 'General Admission'
  // Comped invitation tiers can be day one only, so the confirmation has to
  // say which days the pass is actually good for — "September 17–18" above it
  // is the congress, not necessarily this badge.
  const accessLine = ticket?.access
    ? `<p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>Access:</strong> ${ticket.access}</p>`
    : ''
  const isComp = registration.amount === 0
  const paidAmount = isComp ? 'Complimentary' : formatPrice(registration.amount, true)

  const amountLine = isComp
    ? 'Your <strong>complimentary registration</strong> is confirmed.'
    : `Your payment of <strong>${paidAmount}</strong> has been received.`

  await sendEmail({
    from: FROM,
    to: registration.email,
    subject: 'Registration Confirmed — PepMed 2026',
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <h1 style="font-size: 24px; font-weight: 800; text-transform: uppercase; letter-spacing: -0.02em; margin-bottom: 24px;">
          Registration Confirmed
        </h1>
        <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
          Dear ${registration.firstName},
        </p>
        <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
          Thank you for registering for the <strong>PepMed 2026 Regenerative Health World Congress</strong>.
          ${amountLine}
        </p>
        <div style="background: #F6F8FA; padding: 24px; margin-bottom: 24px;">
          <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #7A8B9C; margin: 0 0 12px;">Event Details</p>
          <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>Date:</strong> September 17–18, 2026</p>
          <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>Location:</strong> Washington, DC</p>
          <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>Ticket:</strong> ${ticketLabel}</p>
          ${accessLine}
        </div>
        <div style="background: #F6F8FA; padding: 24px; margin-bottom: 24px;">
          <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #7A8B9C; margin: 0 0 12px;">Registrant</p>
          <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>${registration.firstName} ${registration.lastName}</strong></p>
          <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;">${registration.email}</p>
          ${registration.organization ? `<p style="font-size: 15px; color: #1A2B3C; margin: 0;">${registration.organization}</p>` : ''}
        </div>
        <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
          We'll send additional details including venue information, agenda, and logistics closer to the event.
        </p>
        <p style="font-size: 13px; color: #7A8B9C; line-height: 1.6;">
          Questions? Contact us at <a href="mailto:conference@pepmed.org" style="color: #5B9EA5;">conference@pepmed.org</a>
        </p>
        <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0;" />
        <p style="font-size: 11px; color: #7A8B9C;">
          American Academy of Peptide Medicine<br />
          PepMed 2026 · Washington, DC
        </p>
      </div>
    `,
  })

  await sendEmail({
    from: FROM,
    to: ADMIN_TO,
    subject: `New Registration: ${registration.firstName} ${registration.lastName}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; padding: 20px;">
        <h2 style="font-size: 18px; margin-bottom: 16px;">New Registration Received</h2>
        <p><strong>Name:</strong> ${registration.firstName} ${registration.lastName}</p>
        <p><strong>Email:</strong> ${registration.email}</p>
        ${registration.organization ? `<p><strong>Organization:</strong> ${registration.organization}</p>` : ''}
        <p><strong>Role:</strong> ${registration.role}</p>
        <p><strong>Ticket:</strong> ${ticketLabel}</p>
        <p><strong>Amount:</strong> ${paidAmount}</p>
        <p><strong>Status:</strong> ${isComp ? 'Complimentary (invite code)' : 'Paid'}</p>
        <p><strong>Eligibility:</strong> ${registration.verificationStatus}${registration.verificationNote ? ` — ${registration.verificationNote}` : ''}</p>
      </div>
    `,
  })
}
