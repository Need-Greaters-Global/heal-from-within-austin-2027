import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { stripe } from '@/lib/stripe'
import { resend } from '@/lib/resend'

const TIER_AMOUNTS = {
  Platinum: 2500000,
  Gold: 1500000,
  Silver: 750000,
}

export async function PATCH(request) {
  const auth = request.headers.get('authorization')
  if (auth !== `Bearer ${process.env.ADMIN_SECRET}`) {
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
              name: `AAPM Congress 2026 — ${inquiry.tier} Sponsorship`,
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

    await resend.emails.send({
      from: 'AAPM Congress <onboarding@resend.dev>',
      to: inquiry.email,
      subject: `${inquiry.tier} Sponsorship Payment — AAPM Congress 2026`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <h1 style="font-size: 24px; font-weight: 800; text-transform: uppercase; margin-bottom: 24px;">
            Sponsorship Payment
          </h1>
          <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
            Dear ${inquiry.contactName},
          </p>
          <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
            Thank you for your interest in sponsoring the AAPM Congress 2026. Please use the link below to complete your <strong>${inquiry.tier}</strong> sponsorship payment.
          </p>
          <div style="background: #F6F8FA; padding: 24px; margin-bottom: 24px;">
            <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>Package:</strong> ${inquiry.tier} Sponsorship</p>
            <p style="font-size: 15px; color: #1A2B3C; margin: 0 0 4px;"><strong>Company:</strong> ${inquiry.companyName}</p>
            <p style="font-size: 15px; color: #1A2B3C; margin: 0;"><strong>Amount:</strong> $${(amount / 100).toLocaleString()}</p>
          </div>
          <a href="${session.url}" style="display: inline-block; background: #1A2B3C; color: #FFFFFF; padding: 16px 32px; text-decoration: none; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em;">
            Complete Payment
          </a>
          <p style="font-size: 13px; color: #7A8B9C; line-height: 1.6; margin-top: 24px;">
            This link expires in 24 hours. If you have questions, contact us at <a href="mailto:sponsors@pepmed.org" style="color: #5B9EA5;">sponsors@pepmed.org</a>
          </p>
          <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0;" />
          <p style="font-size: 11px; color: #7A8B9C;">
            American Academy of Peptide Medicine · AAPM Congress 2026 · Washington, DC
          </p>
        </div>
      `,
    })

    await prisma.sponsorInquiry.update({
      where: { id },
      data: { status: 'invoiced' },
    })

    return NextResponse.json({ success: true, paymentUrl: session.url })
  }

  if (action === 'send-email') {
    await resend.emails.send({
      from: 'AAPM Congress <onboarding@resend.dev>',
      to: inquiry.email,
      subject: `AAPM Congress 2026 — Sponsorship Follow-up`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <h1 style="font-size: 24px; font-weight: 800; text-transform: uppercase; margin-bottom: 24px;">
            Sponsorship Inquiry
          </h1>
          <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
            Dear ${inquiry.contactName},
          </p>
          <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
            ${note || 'Thank you for your interest in sponsoring the AAPM Congress 2026. We would love to discuss how we can create a partnership that aligns with your brand and goals.'}
          </p>
          <p style="font-size: 13px; color: #7A8B9C; line-height: 1.6; margin-top: 24px;">
            Best regards,<br />AAPM Congress Team<br />
            <a href="mailto:sponsors@pepmed.org" style="color: #5B9EA5;">sponsors@pepmed.org</a>
          </p>
        </div>
      `,
    })

    await prisma.sponsorInquiry.update({
      where: { id },
      data: { status: 'contacted' },
    })

    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}
