import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { apiLimiter } from '@/lib/rate-limit'
import { resolveAmount, getTicket } from '@/lib/tickets'

export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = apiLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
  }

  try {
    const { firstName, lastName, email, organization, role, ticketId, paymentIntentId } = await request.json()

    if (!firstName || !lastName || !email || !role || !paymentIntentId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Amount is re-derived from the catalog, never taken from the client.
    const amount = resolveAmount(ticketId)
    if (amount == null) {
      return NextResponse.json({ error: 'Invalid or unavailable ticket type.' }, { status: 400 })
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
