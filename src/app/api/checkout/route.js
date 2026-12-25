import { NextResponse } from 'next/server'
import { isRegistrationOpen, registrationClosedResponse } from '@/lib/registration-switch'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import { clientIp } from '@/lib/client-ip'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { checkoutLimiter } from '@/lib/rate-limit'
import { resolveAmount, getTicket, discountedAmount } from '@/lib/tickets'
import { claimDiscountUse, releaseInviteCode, inviteMessage, normalizeCode } from '@/lib/invite'
import { verifyRegistration } from '@/lib/verify-registration'
import { STATUS } from '@/lib/verification'
import { isSettled } from '@/lib/registration-status'
import { identityWhere, normalizeEmail, normalizeName } from '@/lib/registrant-identity'
import { readAttribution } from '@/lib/attribution'

const MAILBOX = CONFERENCE.contact.email
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX = { name: 100, email: 320, organization: 300 }
const ROLES = new Set(CONFERENCE.audiences.map((a) => a.id))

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
  if (!(await isRegistrationOpen())) return registrationClosedResponse()

  const ip = clientIp(request.headers)
  const { success } = checkoutLimiter(ip)
  if (!success) {
    return NextResponse.json(
      { error: 'Too many attempts from this network. Please wait a minute and try again, or write to ' + MAILBOX + '.' },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const { role, ticketId, npi, discountCode } = body
    const organization = String(body.organization ?? '').trim()

    const firstName = normalizeName(body.firstName)
    const lastName = normalizeName(body.lastName)
    const email = normalizeEmail(body.email)

    if (!firstName || !lastName || !email || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    if (!EMAIL.test(email) || !ROLES.has(role)) {
      return NextResponse.json({ error: 'Please check your email and who you are coming as.' }, { status: 400 })
    }
    if (
      firstName.length > MAX.name ||
      lastName.length > MAX.name ||
      email.length > MAX.email ||
      organization.length > MAX.organization
    ) {
      return NextResponse.json({ error: 'One of those answers is too long.' }, { status: 400 })
    }

    // Price is resolved server-side from the catalog — never from the client.
    const baseAmount = resolveAmount(ticketId)
    if (baseAmount == null) {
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
        { error: `${firstName} ${lastName} is already registered with this email. Write to ${MAILBOX} if you need to make a change, or register a colleague under their own name.` },
        { status: 409 }
      )
    }

    // A draft left by an earlier attempt may still be holding a discount use.
    // Hand it back (and detach it) before this attempt claims its own, so a
    // retry on a single-use code doesn't find its only use held by the very
    // draft it is replacing — and a later overwrite can't release it twice.
    if (existing?.inviteCodeId) {
      await releaseInviteCode(existing.inviteCodeId)
      await prisma.registration.update({
        where: { id: existing.id },
        data: { inviteCodeId: null },
      })
    }

    // A discount code trims the catalog price by its percentage — resolved
    // here, server-side, exactly like the price itself. The client sends only
    // the code string; the percentage it displayed is never trusted. The
    // claim is a single limit-checked UPDATE, so N people racing on the last
    // use of a capped code get exactly one discounted intent between them.
    // Comp codes (percentOff null) belong to /api/invite-register and are
    // refused, so a free-ticket code can't be half-spent on a card payment.
    // `discountRejected` tells the form to drop the applied code and let the
    // visitor retry at full price rather than resubmitting into the same 400.
    let discount = null
    if (discountCode) {
      const claim = await claimDiscountUse(discountCode)
      if (!claim.ok) {
        return NextResponse.json(
          { error: inviteMessage(claim.state), discountRejected: true },
          { status: 400 }
        )
      }
      discount = claim
    }

    const amount = discountedAmount(baseAmount, discount?.percentOff)

    // Everything past the claim must either finish or hand the use back — a
    // Stripe hiccup or a failed write must not burn a use nobody received.
    try {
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
        // Which discount is holding a use for this attempt. Explicitly null
        // otherwise, so a draft that once carried a code doesn't keep it.
        inviteCodeId: discount?.id || null,
        stripeSessionId: paymentIntent.id,
        paymentStatus: 'pending',
        verificationStatus: verification.status,
        verificationType: verification.type,
        verificationValue: verification.value,
        verificationNote: verification.note,
        verifiedAt: verification.status === STATUS.AUTO_APPROVED ? new Date() : null,
        // Where they came from, read from the HttpOnly cookie rather than the
        // POST body so it cannot be spoofed. Spread whole (nulls included):
        // this same object updates an existing draft row, and a partial spread
        // would let a stale value survive a visitor who has since arrived by a
        // different route.
        ...readAttribution(request),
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
          // Visible in the Stripe dashboard, so a discounted charge explains
          // itself without a trip back to the database.
          ...(discount && { discountCode: normalizeCode(discountCode), percentOff: String(discount.percentOff) }),
          // So a sponsor-sourced charge explains itself in the Stripe
          // dashboard without a trip back to the database.
          ...(registration.utmSource && { utmSource: registration.utmSource }),
        },
        receipt_email: email,
      })

      return NextResponse.json({
        registrationId: registration.id,
        clientSecret: paymentIntent.client_secret,
      })
    } catch (checkoutError) {
      // The use was already claimed; give it back rather than burning it on a
      // checkout nobody completed. Mirrors /api/invite-register.
      if (discount) await releaseInviteCode(discount.id)
      throw checkoutError
    }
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
