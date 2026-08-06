import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiLimiter } from '@/lib/rate-limit'
import { redeemInviteCode, releaseInviteCode, inviteMessage, INVITE_TICKET_ID } from '@/lib/invite'
import { sendRegistrationEmails } from '@/lib/emails/registration'
import { STATUS } from '@/lib/verification'
import { isSettled } from '@/lib/registration-status'
import { identityWhere, normalizeEmail, normalizeName } from '@/lib/registrant-identity'

// Complimentary registration for personally invited guests. No Stripe is
// involved — Stripe cannot create a zero-amount PaymentIntent — so this route
// writes the Registration itself and must re-validate the code.
export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = apiLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
  }

  try {
    const body = await request.json()
    const { organization, role, code } = body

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
    const redemption = await redeemInviteCode(code)

    if (!redemption.ok) {
      return NextResponse.json({ error: inviteMessage(redemption.state) }, { status: 403 })
    }

    const data = {
      inviteCodeId: redemption.inviteCodeId || null,
      firstName,
      lastName,
      email,
      organization: organization || null,
      role,
      ticketType: INVITE_TICKET_ID,
      amount: 0,
      stripeSessionId: null,
      paymentStatus: 'comp',
      verificationStatus: STATUS.NOT_REQUIRED,
      verificationNote: redemption.legacy
        ? 'Complimentary — registered with the legacy shared invitation code.'
        : `Complimentary — invitation code${redemption.label ? ` (${redemption.label})` : ''}.`,
      // Stamped up front for the same reason as the paid flow: it marks the
      // confirmation as claimed so nothing else re-sends it. Cleared if the
      // send below throws.
      confirmationSentAt: new Date(),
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
