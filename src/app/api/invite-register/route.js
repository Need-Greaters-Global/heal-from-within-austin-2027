import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { apiLimiter } from '@/lib/rate-limit'
import { isValidInviteCode, INVITE_TICKET_ID } from '@/lib/invite'
import { sendRegistrationEmails } from '@/lib/emails/registration'
import { STATUS } from '@/lib/verification'
import { isSettled } from '@/lib/registration-status'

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
    const { firstName, lastName, email, organization, role, code } = await request.json()

    if (!firstName || !lastName || !email || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (!isValidInviteCode(code)) {
      return NextResponse.json({ error: 'That invitation code is not valid.' }, { status: 403 })
    }

    // An unpaid row from an abandoned card attempt is a draft, not a duplicate —
    // see src/lib/registration-status.js. Comping a guest overwrites it.
    const existing = await prisma.registration.findUnique({ where: { email } })

    if (existing && isSettled(existing.paymentStatus)) {
      return NextResponse.json({ error: 'This email is already registered' }, { status: 409 })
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
    }

    const registration = existing
      ? await prisma.registration.update({ where: { email }, data })
      : await prisma.registration.create({ data })

    await sendRegistrationEmails(registration)

    return NextResponse.json({ registrationId: registration.id })
  } catch (error) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'This email is already registered' }, { status: 409 })
    }
    console.error('invite-register failed:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
