import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { notifyAdmins, EMAIL_FROM, ADMIN_TO } from '@/lib/resend'
import { contactLimiter } from '@/lib/rate-limit'

export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = contactLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests. Please try again in a few minutes.' }, { status: 429 })
  }

  try {
    const body = await request.json()
    const { name, email, organization, message } = body

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      )
    }

    await prisma.contactMessage.create({
      data: {
        name,
        email,
        organization: organization || null,
        message: message || null,
      },
    })

    // The message is already stored and visible in /admin, so a mail outage
    // must not tell the sender their message failed. Logged loudly instead.
    await notifyAdmins({
      from: EMAIL_FROM,
      to: ADMIN_TO,
      subject: `New Contact: ${name}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; padding: 20px;">
          <h2 style="font-size: 18px; margin-bottom: 16px;">New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          ${organization ? `<p><strong>Organization:</strong> ${organization}</p>` : ''}
          ${message ? `<p><strong>Message:</strong><br/>${message}</p>` : '<p><em>No message provided.</em></p>'}
        </div>
      `,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    )
  }
}
