import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resend } from '@/lib/resend'
import { contactLimiter } from '@/lib/rate-limit'

export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = contactLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests. Please try again in a few minutes.' }, { status: 429 })
  }

  try {
    const body = await request.json()
    const { companyName, contactName, email, phone, tier, message } = body

    if (!companyName || !contactName || !email || !tier) {
      return NextResponse.json({ error: 'Please fill in all required fields' }, { status: 400 })
    }

    await prisma.sponsorInquiry.create({
      data: {
        companyName,
        contactName,
        email,
        phone: phone || null,
        tier,
        message: message || null,
      },
    })

    await resend.emails.send({
      from: 'AAPM Congress <onboarding@resend.dev>',
      to: 'alifiratcobanoglu@gmail.com',
      subject: `New Sponsor Inquiry: ${companyName} (${tier})`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; padding: 20px;">
          <h2 style="font-size: 18px; margin-bottom: 16px;">New Sponsor Inquiry</h2>
          <p><strong>Company:</strong> ${companyName}</p>
          <p><strong>Contact:</strong> ${contactName}</p>
          <p><strong>Email:</strong> ${email}</p>
          ${phone ? `<p><strong>Phone:</strong> ${phone}</p>` : ''}
          <p><strong>Tier:</strong> ${tier}</p>
          ${message ? `<p><strong>Message:</strong><br/>${message}</p>` : ''}
        </div>
      `,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
