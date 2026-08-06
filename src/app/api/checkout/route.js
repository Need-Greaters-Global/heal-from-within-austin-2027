import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { apiLimiter } from '@/lib/rate-limit'
import { resolveAmount, getTicket } from '@/lib/tickets'
import { verifyRegistration } from '@/lib/verify-registration'
import { STATUS } from '@/lib/verification'
import { isSettled } from '@/lib/registration-status'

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

    // Guard against a mismatched intent (e.g. a cheap PI paired with a pricier
    // ticket): the PaymentIntent's real amount must equal the catalog price.
    // Checked before anything is written, so a bad pairing leaves no row behind.
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
    if (paymentIntent.amount !== amount) {
      return NextResponse.json({ error: 'Payment amount mismatch.' }, { status: 400 })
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

    // This row is written BEFORE the card is confirmed, so an abandoned or
    // declined attempt leaves an unpaid row behind. Failing the retry on the
    // unique-email constraint would lock that person out of the conference
    // permanently (it did — Damonica Gorrell, Aug 5 2026), so an unpaid row is
    // treated as a draft and overwritten. Only a settled registration — one
    // that has actually been paid or comped — is a genuine duplicate.
    const existing = await prisma.registration.findUnique({ where: { email } })

    if (existing && isSettled(existing.paymentStatus)) {
      return NextResponse.json(
        { error: 'This email is already registered. Contact conference@pepmed.org if you need to make a change.' },
        { status: 409 }
      )
    }

    const data = {
      firstName,
      lastName,
      email,
      organization: organization || null,
      role,
      ticketType: getTicket(ticketId).id,
      amount,
      stripeSessionId: paymentIntentId,
      paymentStatus: 'pending',
      verificationStatus: verification.status,
      verificationType: verification.type,
      verificationValue: verification.value,
      verificationNote: verification.note,
      verifiedAt: verification.status === STATUS.AUTO_APPROVED ? new Date() : null,
    }

    // A retry arrives with a fresh PaymentIntent, and the abandoned row still
    // holds the old one. stripeSessionId is unique, so release it from any
    // other unpaid row before claiming it.
    await prisma.registration.updateMany({
      where: { stripeSessionId: paymentIntentId, paymentStatus: 'pending', email: { not: email } },
      data: { stripeSessionId: null },
    })

    const registration = existing
      ? await prisma.registration.update({ where: { email }, data })
      : await prisma.registration.create({ data })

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
    console.error('checkout failed:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
