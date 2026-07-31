import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { apiLimiter } from '@/lib/rate-limit'
import { resolveAmount, getTicket } from '@/lib/tickets'
import { verifyRegistration } from '@/lib/verify-registration'
import { STATUS } from '@/lib/verification'

export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = apiLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
  }

  try {
    const { firstName, lastName, email, organization, role, ticketId, paymentIntentId, npi } = await request.json()

    if (!firstName || !lastName || !email || !role || !paymentIntentId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Amount is re-derived from the catalog, never taken from the client.
    const amount = resolveAmount(ticketId)
    if (amount == null) {
      return NextResponse.json({ error: 'Invalid or unavailable ticket type.' }, { status: 400 })
    }

    // Eligibility for the discounted tiers is decided here, server-side. The
    // client runs the same rules for live feedback but its result is ignored.
    const verification = await verifyRegistration({
      ticketId,
      email,
      firstName,
      lastName,
      npi,
    })

    if (!verification.ok) {
      return NextResponse.json({ error: verification.error }, { status: 400 })
    }

    const registration = await prisma.registration.create({
      data: {
        firstName,
        lastName,
        email,
        organization: organization || null,
        role,
        ticketType: getTicket(ticketId).id,
        amount,
        stripeSessionId: paymentIntentId,
        verificationStatus: verification.status,
        verificationType: verification.type,
        verificationValue: verification.value,
        verificationNote: verification.note,
        verifiedAt: verification.status === STATUS.AUTO_APPROVED ? new Date() : null,
      },
    })

    // Guard against a mismatched intent (e.g. a cheap PI paired with a pricier
    // ticket): the PaymentIntent's real amount must equal the catalog price.
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
    if (paymentIntent.amount !== amount) {
      await prisma.registration.delete({ where: { id: registration.id } })
      return NextResponse.json({ error: 'Payment amount mismatch.' }, { status: 400 })
    }

    await stripe.paymentIntents.update(paymentIntentId, {
      metadata: {
        registrationId: registration.id,
        firstName,
        lastName,
        email,
        role,
        ticketType: getTicket(ticketId).id,
      },
      receipt_email: email,
    })

    return NextResponse.json({ registrationId: registration.id })
  } catch (error) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'This email is already registered' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
