import { NextResponse } from 'next/server'
import { SALES_CLOSED, salesClosedResponse } from '@/lib/sales'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { checkoutLimiter } from '@/lib/rate-limit'
import { EXHIBIT_SPONSORSHIP_AMOUNT } from '@/lib/tickets'
import { releaseInviteCode } from '@/lib/invite'
import { isSettled } from '@/lib/registration-status'
import { identityWhere, normalizeEmail, normalizeName } from '@/lib/registrant-identity'

// Exhibit Sponsorship checkout — $3,500, paid on the site, including two
// attendee passes registered by name in the same flow (Sara, Aug 25 2026).
//
// One call at the moment the visitor pays, mirroring /api/checkout: it
// validates both attendees, writes a SponsorInquiry and two Registration
// rows, creates the PaymentIntent and hands back the client secret. The
// registration ids ride in the intent metadata so the webhook and the browser
// callback can confirm all three rows from the payment alone.
export async function POST(request) {
  // PepMed 2026 is over: nothing is for sale. See src/lib/sales.js.
  if (SALES_CLOSED) return salesClosedResponse()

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
    const companyName = (body.companyName || '').trim()
    const contactName = (body.contactName || '').trim()
    const email = normalizeEmail(body.email)
    const phone = (body.phone || '').trim()

    const attendees = (Array.isArray(body.attendees) ? body.attendees : [])
      .slice(0, 2)
      .map((a) => ({
        firstName: normalizeName(a?.firstName),
        lastName: normalizeName(a?.lastName),
        email: normalizeEmail(a?.email),
      }))

    if (!companyName || !contactName || !email) {
      return NextResponse.json({ error: 'Missing required company or contact fields.' }, { status: 400 })
    }
    if (attendees.length !== 2 || attendees.some((a) => !a.firstName || !a.lastName || !a.email)) {
      return NextResponse.json({ error: 'Please provide first name, last name and email for both attendees.' }, { status: 400 })
    }

    const [a1, a2] = attendees
    if (a1.email === a2.email && a1.firstName === a2.firstName && a1.lastName === a2.lastName) {
      return NextResponse.json({ error: 'The two attendee passes must be for two different people.' }, { status: 400 })
    }

    // Same duplicate rules as the ticket checkout: a settled registration
    // blocks, an unpaid draft is overwritten (and hands back any discount use
    // it was holding).
    const existingRows = []
    for (const attendee of attendees) {
      const identity = identityWhere(attendee)
      const existing = await prisma.registration.findUnique({ where: identity })

      if (existing && isSettled(existing.paymentStatus)) {
        return NextResponse.json(
          { error: `${attendee.firstName} ${attendee.lastName} is already registered with this email. Contact conference@pepmed.org to sort out their pass.` },
          { status: 409 }
        )
      }

      if (existing?.inviteCodeId) {
        await releaseInviteCode(existing.inviteCodeId)
        await prisma.registration.update({
          where: { id: existing.id },
          data: { inviteCodeId: null },
        })
      }

      existingRows.push(existing)
    }

    const inquiry = await prisma.sponsorInquiry.create({
      data: {
        companyName,
        contactName,
        email,
        phone: phone || null,
        tier: 'Exhibit Sponsor',
        message: `Attendees: ${a1.firstName} ${a1.lastName} <${a1.email}>, ${a2.firstName} ${a2.lastName} <${a2.email}>`,
      },
    })

    // Price is a server-side constant — the client never sends an amount.
    const paymentIntent = await stripe.paymentIntents.create({
      amount: EXHIBIT_SPONSORSHIP_AMOUNT,
      currency: 'usd',
      payment_method_types: ['card'],
      receipt_email: email,
      metadata: {
        exhibitSponsorship: '1',
        sponsorInquiryId: inquiry.id,
        companyName,
      },
    })

    // The attendee passes are $0 rows — the money lives on the sponsorship,
    // and the confirmation email correctly reads them as included seats.
    // stripeSessionId (unique) goes on the first row only, for traceability.
    const registrationIds = []
    for (const [i, attendee] of attendees.entries()) {
      const data = {
        ...attendee,
        organization: companyName,
        role: 'exhibitor',
        ticketType: 'exhibit-sponsor',
        amount: 0,
        inviteCodeId: null,
        stripeSessionId: i === 0 ? paymentIntent.id : undefined,
        paymentStatus: 'pending',
        verificationStatus: 'not_required',
      }
      const row = existingRows[i]
        ? await prisma.registration.update({ where: { id: existingRows[i].id }, data })
        : await prisma.registration.create({ data })
      registrationIds.push(row.id)
    }

    await stripe.paymentIntents.update(paymentIntent.id, {
      metadata: {
        exhibitSponsorship: '1',
        sponsorInquiryId: inquiry.id,
        companyName,
        registrationIds: registrationIds.join(','),
      },
    })

    return NextResponse.json({ clientSecret: paymentIntent.client_secret })
  } catch (error) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'One of the attendees is already registered with this email address.' }, { status: 409 })
    }
    console.error('exhibit checkout failed:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
