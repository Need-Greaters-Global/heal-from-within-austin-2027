import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { checkoutLimiter } from '@/lib/rate-limit'
import { resolveAmount, getTicket } from '@/lib/tickets'
import { verifyRegistration } from '@/lib/verify-registration'
import { STATUS } from '@/lib/verification'
import { isSettled } from '@/lib/registration-status'
import { identityWhere, normalizeEmail, normalizeName } from '@/lib/registrant-identity'

// One call, made once, at the moment the visitor actually pays: it validates
// eligibility, creates the PaymentIntent, writes the Registration, and hands
// back the client secret for stripe.confirmPayment().
//
// The PaymentIntent used to be created up front by /api/create-payment-intent
// on page load AND on every ticket-tier click, which burned through the rate
// limit while someone was merely comparing prices — the 11th request in a
// minute returned 429 and the page showed "Unable to start checkout". It also
// left an abandoned intent in Stripe for every click (89 of the first 96).
export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = checkoutLimiter(ip)
  if (!success) {
    return NextResponse.json(
      { error: 'Too many attempts from this network. Please wait a minute and try again, or email conference@pepmed.org.' },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const { organization, role, ticketId, npi } = body

    const firstName = normalizeName(body.firstName)
    const lastName = normalizeName(body.lastName)
    const email = normalizeEmail(body.email)

    if (!firstName || !lastName || !email || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Price is resolved server-side from the catalog — never from the client.
    const amount = resolveAmount(ticketId)
    if (amount == null) {
      return NextResponse.json({ error: 'Invalid or unavailable ticket type.' }, { status: 400 })
    }

    // Eligibility for the discounted tiers is decided here, server-side. The
    // client runs the same rules for live feedback but its result is ignored.
    // Runs before any intent exists, so an ineligible attempt costs nothing.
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

    // Identity is the person, not the mailbox — colleagues sharing one address
    // each get their own row. An unpaid row is a draft left by an attempt that
    // never got paid for, not a duplicate (see src/lib/registration-status.js):
    // overwrite it, or this becomes a permanent lockout on retry.
    const identity = identityWhere({ email, firstName, lastName })
    const existing = await prisma.registration.findUnique({ where: identity })

    if (existing && isSettled(existing.paymentStatus)) {
      return NextResponse.json(
        { error: `${firstName} ${lastName} is already registered with this email. Contact conference@pepmed.org if you need to make a change, or register a colleague under their own name.` },
        { status: 409 }
      )
    }

    // A retry after a declined card can reuse the previous intent as long as
    // nothing about it changed — no point stacking up dead intents.
    const paymentIntent = await reusableIntent(existing, amount) ||
      await stripe.paymentIntents.create({
        amount,
        currency: 'usd',
        payment_method_types: ['card'],
        metadata: { ticketType: getTicket(ticketId).id },
      })

    // stripeSessionId is unique; release it from any other unpaid row first.
    await prisma.registration.updateMany({
      where: { stripeSessionId: paymentIntent.id, paymentStatus: 'pending', email: { not: email } },
      data: { stripeSessionId: null },
    })

    const data = {
      firstName,
      lastName,
      email,
      organization: organization || null,
      role,
      ticketType: getTicket(ticketId).id,
      amount,
      stripeSessionId: paymentIntent.id,
      paymentStatus: 'pending',
      verificationStatus: verification.status,
      verificationType: verification.type,
      verificationValue: verification.value,
      verificationNote: verification.note,
      verifiedAt: verification.status === STATUS.AUTO_APPROVED ? new Date() : null,
    }

    const registration = existing
      ? await prisma.registration.update({ where: identity, data })
      : await prisma.registration.create({ data })

    await stripe.paymentIntents.update(paymentIntent.id, {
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

    return NextResponse.json({
      registrationId: registration.id,
      clientSecret: paymentIntent.client_secret,
    })
  } catch (error) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'This person is already registered with this email address.' }, { status: 409 })
    }
    console.error('checkout failed:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}

// The draft row's intent, but only if it is still awaiting a card for exactly
// this price. A different tier, or an intent already processing or succeeded,
// means a fresh one is required.
async function reusableIntent(existing, amount) {
  if (!existing?.stripeSessionId) return null

  try {
    const prior = await stripe.paymentIntents.retrieve(existing.stripeSessionId)
    const reusable = prior.status === 'requires_payment_method' && prior.amount === amount
    return reusable ? prior : null
  } catch {
    return null
  }
}
