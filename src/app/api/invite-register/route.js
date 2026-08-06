import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiLimiter } from '@/lib/rate-limit'
import { isValidInviteCode, INVITE_TICKET_ID } from '@/lib/invite'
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

    if (!isValidInviteCode(code)) {
      return NextResponse.json({ error: 'That invitation code is not valid.' }, { status: 403 })
    }

    // Identity is the person, not the mailbox. An unpaid row from an abandoned
    // card attempt is a draft, not a duplicate — see registration-status.js.
    const identity = identityWhere({ email, firstName, lastName })
    const existing = await prisma.registration.findUnique({ where: identity })

    if (existing && isSettled(existing.paymentStatus)) {
      return NextResponse.json({ error: `${firstName} ${lastName} is already registered with this email.` }, { status: 409 })
    }

    const data = {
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
      verificationNote: 'Complimentary — registered with an invitation code.',
      // Stamped up front for the same reason as the paid flow: it marks the
      // confirmation as claimed so nothing else re-sends it. Cleared if the
      // send below throws.
      confirmationSentAt: new Date(),
    }

    const registration = existing
      ? await prisma.registration.update({ where: identity, data })
      : await prisma.registration.create({ data })

    try {
      await sendRegistrationEmails(registration)
    } catch (sendError) {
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
