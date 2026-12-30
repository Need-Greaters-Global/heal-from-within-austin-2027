import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'
import { sendEmail, EMAIL_FROM } from '@/lib/resend'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { SALES_CLOSED } from '@/lib/sales'
import { sponsorFollowUpEmail, sponsorPaymentEmail } from '@/lib/emails/sponsor'

// The first conference's prices. Austin's are not set yet, so the payment link
// is refused below while SALES_CLOSED holds: put the new prices in here, and in
// TIER_PRICES in src/app/admin/page.js, before opening it.
const TIER_AMOUNTS = {
  Platinum: 2500000,
  Gold: 1500000,
  Silver: 750000,
}

export async function PATCH(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, action, note } = await request.json()

  if (!id || !action) {
    return NextResponse.json({ error: 'Missing id or action' }, { status: 400 })
  }

  const inquiry = await prisma.sponsorInquiry.findUnique({ where: { id } })
  if (!inquiry) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  if (action === 'update-status') {
    const updated = await prisma.sponsorInquiry.update({
      where: { id },
      data: { status: note },
    })
    return NextResponse.json({ sponsor: updated })
  }

  if (action === 'send-payment-link') {
    if (SALES_CLOSED) {
      return NextResponse.json(
        { error: 'Sponsorship prices for Austin are not set yet, so no payment link can be sent.' },
        { status: 410 },
      )
    }

    const amount = TIER_AMOUNTS[inquiry.tier]
    if (!amount) {
      return NextResponse.json({ error: 'Unknown tier' }, { status: 400 })
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: inquiry.email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Heal From Within 2027: ${inquiry.tier} sponsorship`,
              description: `${inquiry.tier} sponsorship package for ${inquiry.companyName}`,
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      metadata: {
        sponsorInquiryId: inquiry.id,
        tier: inquiry.tier,
        companyName: inquiry.companyName,
      },
      success_url: `${request.headers.get('origin')}/sponsors/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${request.headers.get('origin')}/sponsors`,
    })

    await sendEmail({
      from: EMAIL_FROM,
      to: inquiry.email,
      ...sponsorPaymentEmail({
        contactName: inquiry.contactName,
        companyName: inquiry.companyName,
        tier: inquiry.tier,
        amount,
        url: session.url,
      }),
    })

    await prisma.sponsorInquiry.update({
      where: { id },
      data: { status: 'invoiced' },
    })

    return NextResponse.json({ success: true, paymentUrl: session.url })
  }

  if (action === 'send-email') {
    try {
      await sendEmail({
        from: EMAIL_FROM,
        to: inquiry.email,
        ...sponsorFollowUpEmail({ contactName: inquiry.contactName, note }),
      })
    } catch (error) {
      console.error('Sponsor email failed:', error.message)
      return NextResponse.json({ error: 'The email could not be sent.' }, { status: 502 })
    }

    await prisma.sponsorInquiry.update({
      where: { id },
      data: { status: 'contacted' },
    })

    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
