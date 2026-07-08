import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { resend } from '@/lib/resend'
import { getTicket, formatPrice } from '@/lib/tickets'

export async function POST(request) {
  try {
    const { paymentIntentId } = await request.json()

    if (!paymentIntentId) {
      return NextResponse.json({ error: 'Missing payment intent ID' }, { status: 400 })
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (paymentIntent.status !== 'succeeded') {
      return NextResponse.json({ error: 'Payment not completed' }, { status: 400 })
    }

    const registration = await prisma.registration.update({
      where: { stripeSessionId: paymentIntent.id },
      data: { paymentStatus: 'paid' },
    })

    const ticketLabel = getTicket(registration.ticketType)?.label || 'General Admission'
    const paidAmount = formatPrice(registration.amount, true)

    await resend.emails.send({
      from: 'PepMed 2026 <onboarding@resend.dev>',
      to: registration.email,
      subject: 'Registration Confirmed — PepMed 2026',
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <h1 style="font-size: 24px; font-weight: 800; text-transform: uppercase; letter-spacing: -0.02em; margin-bottom: 24px;">
            Registration Confirmed
          </h1>
          <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
            Dear ${registration.firstName},
          </p>
          <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
            Thank you for registering for the <strong>First Annual Congress of the American Academy of Peptide Medicine</strong>.
            Your payment of <strong>${paidAmount}</strong> has been received.
          </p>
          <div style="background: #F6F8FA; padding: 24px; margin-bottom: 24px;">
            <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #7A8B9C; margin: 0 0 12px;">Event Details</p>
            <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>Date:</strong> September 17–18, 2026</p>
            <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>Location:</strong> Washington, DC</p>
            <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>Ticket:</strong> ${ticketLabel}</p>
          </div>
          <div style="background: #F6F8FA; padding: 24px; margin-bottom: 24px;">
            <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #7A8B9C; margin: 0 0 12px;">Registrant</p>
            <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>${registration.firstName} ${registration.lastName}</strong></p>
            <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;">${registration.email}</p>
            ${registration.organization ? `<p style="font-size: 15px; color: #1A2B3C; margin: 0;">${registration.organization}</p>` : ''}
          </div>
          <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
            We'll send additional details including venue information, agenda, and logistics closer to the event.
          </p>
          <p style="font-size: 13px; color: #7A8B9C; line-height: 1.6;">
            Questions? Contact us at <a href="mailto:conference@pepmed.org" style="color: #5B9EA5;">conference@pepmed.org</a>
          </p>
          <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0;" />
          <p style="font-size: 11px; color: #7A8B9C;">
            American Academy of Peptide Medicine<br />
            PepMed 2026 · Washington, DC
          </p>
        </div>
      `,
    })

    await resend.emails.send({
      from: 'PepMed 2026 <onboarding@resend.dev>',
      to: 'alifiratcobanoglu@gmail.com',
      subject: `New Registration: ${registration.firstName} ${registration.lastName}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; padding: 20px;">
          <h2 style="font-size: 18px; margin-bottom: 16px;">New Registration Received</h2>
          <p><strong>Name:</strong> ${registration.firstName} ${registration.lastName}</p>
          <p><strong>Email:</strong> ${registration.email}</p>
          ${registration.organization ? `<p><strong>Organization:</strong> ${registration.organization}</p>` : ''}
          <p><strong>Role:</strong> ${registration.role}</p>
          <p><strong>Ticket:</strong> ${ticketLabel}</p>
          <p><strong>Amount:</strong> ${paidAmount}</p>
          <p><strong>Status:</strong> Paid</p>
        </div>
      `,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to confirm registration' },
      { status: 500 }
    )
  }
}
