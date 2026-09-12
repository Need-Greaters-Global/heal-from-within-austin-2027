// Wellness Lounge booking emails: the attendee's confirmation, and a heads-up
// to the admins. Same hand-rolled inline-style HTML as registration.js.
//
// The attendee's own words (name, organization, notes) are escaped — the
// registration template trusts its inputs because they came through Stripe
// or an invite gate; this form is open to anyone with the link.

import { sendEmail, notifyAdmins, EMAIL_FROM as FROM, ADMIN_TO } from '@/lib/resend'
import { getLoungeDay, getLoungeService, formatSlot, formatAddons } from '@/lib/lounge'

function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
}

const line = (label, value) =>
  `<p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>${label}:</strong> ${value}</p>`

function describe(booking) {
  const day = getLoungeDay(booking.day)
  const service = getLoungeService(booking.service)
  return {
    when: `${day?.date || booking.day}, ${formatSlot(booking.slot)} ET`,
    service: service?.label || booking.service,
    addons: formatAddons(booking.addons),
  }
}

export async function sendLoungeConfirmation(booking) {
  const d = describe(booking)
  const addonsLine = d.addons
    ? line('Add-on interest', `${escapeHtml(d.addons)} <span style="color: #7A8B9C;">(paid on site)</span>`)
    : ''

  await sendEmail({
    from: FROM,
    to: booking.email,
    subject: 'Wellness Lounge Appointment Confirmed — PepMed 2026',
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <h1 style="font-size: 24px; font-weight: 800; text-transform: uppercase; letter-spacing: -0.02em; margin-bottom: 24px;">
          Appointment Confirmed
        </h1>
        <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
          Dear ${escapeHtml(booking.firstName)},
        </p>
        <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
          Your appointment at the <strong>Wellness Lounge presented by Arete</strong> during the
          PepMed 2026 Regenerative Health World Congress is confirmed.
        </p>
        <div style="background: #F6F8FA; padding: 24px; margin-bottom: 24px;">
          <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #7A8B9C; margin: 0 0 12px;">Appointment</p>
          ${line('When', escapeHtml(d.when))}
          ${line('Service', escapeHtml(d.service))}
          ${addonsLine}
          ${line('Where', 'Wellness Lounge, Four Seasons Hotel Washington, DC')}
          ${booking.waiverAcceptedAt ? line('Consent and release', `signed by ${escapeHtml(booking.waiverSignature)}`) : ''}
        </div>
        <div style="background: #F6F8FA; padding: 24px; margin-bottom: 24px;">
          <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #7A8B9C; margin: 0 0 12px;">Booked for</p>
          <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>${escapeHtml(booking.firstName)} ${escapeHtml(booking.lastName)}</strong></p>
          <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;">${escapeHtml(booking.email)}</p>
          <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;">${escapeHtml(booking.phone)}</p>
          ${booking.organization ? `<p style="font-size: 15px; color: #1A2B3C; margin: 0;">${escapeHtml(booking.organization)}</p>` : ''}
        </div>
        <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
          Please arrive a few minutes early and bring photo ID matching this booking. The Arete team will confirm your details and have a short intake form for you on site.
        </p>
        <p style="font-size: 13px; color: #7A8B9C; line-height: 1.6;">
          Need to change or cancel? Email <a href="mailto:conference@pepmed.org" style="color: #5B9EA5;">conference@pepmed.org</a>
        </p>
        <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0;" />
        <p style="font-size: 11px; color: #7A8B9C;">
          American Academy of Peptide Medicine<br />
          PepMed 2026 · Washington, DC
        </p>
      </div>
    `,
  })
}

// The row is already in Postgres and on the admin list — a mail outage here
// is logged, never surfaced to the attendee.
export async function notifyLoungeBooking(booking) {
  const d = describe(booking)
  await notifyAdmins({
    from: FROM,
    to: ADMIN_TO,
    subject: `Lounge booking: ${booking.firstName} ${booking.lastName} — ${d.when}`,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; padding: 20px;">
        <h2 style="font-size: 18px; margin-bottom: 16px;">New Wellness Lounge Booking</h2>
        <p><strong>When:</strong> ${escapeHtml(d.when)}</p>
        <p><strong>Service:</strong> ${escapeHtml(d.service)}</p>
        ${d.addons ? `<p><strong>Add-on interest:</strong> ${escapeHtml(d.addons)}</p>` : ''}
        <p><strong>Name:</strong> ${escapeHtml(booking.firstName)} ${escapeHtml(booking.lastName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(booking.email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(booking.phone)}</p>
        ${booking.organization ? `<p><strong>Organization:</strong> ${escapeHtml(booking.organization)}</p>` : ''}
        ${booking.notes ? `<p><strong>Notes:</strong><br/>${escapeHtml(booking.notes)}</p>` : ''}
      </div>
    `,
  })
}
