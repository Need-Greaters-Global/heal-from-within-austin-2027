import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { resend } from '@/lib/resend'

export async function POST(request) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  let event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch (error) {
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    )
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object

    // Sponsor payment
    if (session.metadata?.sponsorInquiryId) {
      await prisma.sponsorInquiry.update({
        where: { id: session.metadata.sponsorInquiryId },
        data: { status: 'paid' },
      })

      await resend.emails.send({
        from: 'AAPM Congress <onboarding@resend.dev>',
        to: 'alifiratcobanoglu@gmail.com',
        subject: `Sponsor Payment Received: ${session.metadata.companyName} (${session.metadata.tier})`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; padding: 20px;">
            <h2 style="font-size: 18px; margin-bottom: 16px;">Sponsor Payment Received</h2>
            <p><strong>Company:</strong> ${session.metadata.companyName}</p>
            <p><strong>Tier:</strong> ${session.metadata.tier}</p>
            <p><strong>Amount:</strong> $${(session.amount_total / 100).toLocaleString()}</p>
          </div>
        `,
      })
    }

    // Registration payment
    if (session.metadata?.registrationId) {
      await prisma.registration.update({
        where: { stripeSessionId: session.id },
        data: { paymentStatus: 'paid' },
      })
    }
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object

    if (pi.metadata?.registrationId) {
      await prisma.registration.update({
        where: { stripeSessionId: pi.id },
        data: { paymentStatus: 'paid' },
      })
    }
  }

  return NextResponse.json({ received: true })
}
