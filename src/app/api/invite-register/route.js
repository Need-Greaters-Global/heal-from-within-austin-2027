import { NextResponse } from 'next/server'
import { SALES_CLOSED, salesClosedResponse } from '@/lib/sales'
import { prisma } from '@/lib/prisma'
import { compRegisterLimiter } from '@/lib/rate-limit'
import { redeemInviteCode, releaseInviteCode, inviteMessage, INVITE_TICKET_ID } from '@/lib/invite'
import { redeemInviteLink, linkMessage } from '@/lib/invite-link'
import { sendRegistrationEmails } from '@/lib/emails/registration'
import { STATUS } from '@/lib/verification'
import { isSettled } from '@/lib/registration-status'
import { identityWhere, normalizeEmail, normalizeName } from '@/lib/registrant-identity'
import { readAttribution } from '@/lib/attribution'

// Complimentary registration for personally invited guests. No Stripe is
// involved — Stripe cannot create a zero-amount PaymentIntent — so this route
// writes the Registration itself and must re-validate the grant.
//
// Two doors, one write path. `code` is a secret the guest types on /register;
// `linkPath` is an invitation link they simply opened (/invite/<path>), which
// additionally carries its own ticket tier and email-domain rule. Both spend a
// countable use of the same InviteCode row, and both must survive the identity
// check, the duplicate check and the release-on-failure below — which is why
// they meet here rather than in a second route that would have to repeat all
// three.
export async function POST(request) {
  // PepMed 2026 is over: nothing is for sale. See src/lib/sales.js.
  if (SALES_CLOSED) return salesClosedResponse()

  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = compRegisterLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
  }

  try {
    const body = await request.json()
    const { organization, code, linkPath } = body
    // An invitation link is aimed at one audience by definition, so its form
    // does not make the visitor classify themselves; policy/legislative is the
    // sensible default for the audience these links were built for, and the
    // form still sends an explicit role when it offers the choice.
    const role = body.role || (linkPath ? 'policy' : null)

    const firstName = normalizeName(body.firstName)
    const lastName = normalizeName(body.lastName)
    const email = normalizeEmail(body.email)

    if (!firstName || !lastName || !email || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Identity is the person, not the mailbox. An unpaid row from an abandoned
    // card attempt is a draft, not a duplicate — see registration-status.js.
    // Checked before the code is spent, so a duplicate attempt doesn't burn it.
    const identity = identityWhere({ email, firstName, lastName })
    const existing = await prisma.registration.findUnique({ where: identity })

    if (existing && isSettled(existing.paymentStatus)) {
      return NextResponse.json({ error: `${firstName} ${lastName} is already registered with this email.` }, { status: 409 })
    }

    // Spends a use. Everything after this must either succeed or hand it back.
    const redemption = linkPath
      ? await redeemInviteLink(linkPath, email)
      : await redeemInviteCode(code)

    if (!redemption.ok) {
      return NextResponse.json(
        {
          error: linkPath
            ? linkMessage(redemption.state, redemption.link)
            : inviteMessage(redemption.state),
          // Lets the landing page swap itself for the "all claimed" panel when
          // the last seat went while this form was being filled in.
          state: redemption.state,
        },
        { status: 403 }
      )
    }

    // A link says which comped tier it seats people in (day one, or both
    // days); a typed code is always the original Special Invite.
    const ticketType = redemption.ticketType || INVITE_TICKET_ID

    // The mailbox is the proof: the confirmation and the badge go there, so an
    // address that matched the link's .gov rule is a verified eligibility, not
    // an unchecked claim.
    const domainVerified = Boolean(redemption.matchedDomain)

    const data = {
      inviteCodeId: redemption.inviteCodeId || null,
      firstName,
      lastName,
      email,
      organization: organization || null,
      role,
      ticketType,
      amount: 0,
      stripeSessionId: null,
      paymentStatus: 'comp',
      verificationStatus: domainVerified ? STATUS.AUTO_APPROVED : STATUS.NOT_REQUIRED,
      verificationType: domainVerified ? 'email-domain' : null,
      verificationValue: redemption.matchedDomain || null,
      verifiedAt: domainVerified ? new Date() : null,
      verificationNote: linkPath
        ? `Complimentary — invitation link${redemption.label ? ` (${redemption.label})` : ''}.`
        : redemption.legacy
          ? 'Complimentary — registered with the legacy shared invitation code.'
          : `Complimentary — invitation code${redemption.label ? ` (${redemption.label})` : ''}.`,
      // Stamped up front for the same reason as the paid flow: it marks the
      // confirmation as claimed so nothing else re-sends it. Cleared if the
      // send below throws.
      confirmationSentAt: new Date(),
      // Mirrors /api/checkout. A comped guest still came from somewhere, and a
      // sponsor whose link produced comped registrations rather than paid ones
      // has still produced attendees — the report should be able to say so.
      ...readAttribution(request),
    }

    let registration
    try {
      registration = existing
        ? await prisma.registration.update({ where: identity, data })
        : await prisma.registration.create({ data })
    } catch (writeError) {
      // The use was already claimed; give it back rather than burning the
      // guest's only invitation on a failed write.
      await releaseInviteCode(redemption.inviteCodeId)
      throw writeError
    }

    try {
      await sendRegistrationEmails(registration)
    } catch (sendError) {
      // The registration itself stands — only the email failed. Keep the code
      // spent (they ARE registered) and let the confirmation be re-sent.
      await prisma.registration.update({
        where: { id: registration.id },
        data: { confirmationSentAt: null },
      })
      throw sendError
    }

    return NextResponse.json({ registrationId: registration.id })
  } catch (error) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'This person is already registered with this email address.' }, { status: 409 })
    }
    console.error('invite-register failed:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
