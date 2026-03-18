import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { resend } from '@/lib/resend'

export async function PATCH(request) {
  const auth = request.headers.get('authorization')
  if (auth !== `Bearer ${process.env.ADMIN_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { id, action, message } = await request.json()

    if (!id || !action) {
      return NextResponse.json({ error: 'Missing id or action' }, { status: 400 })
    }

    const contact = await prisma.contactMessage.findUnique({ where: { id } })
    if (!contact) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    if (action === 'reply') {
      if (!message) {
        return NextResponse.json({ error: 'Message is required' }, { status: 400 })
      }

      await prisma.contactMessage.update({
        where: { id },
        data: { status: 'replied' },
      })

      try {
        await resend.emails.send({
          from: 'AAPM Congress <onboarding@resend.dev>',
          to: contact.email,
          subject: 'Re: Your Inquiry — AAPM Congress 2026',
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
              <h1 style="font-size: 20px; font-weight: 700; margin-bottom: 24px;">
                AAPM Congress 2026
              </h1>
              <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
                Dear ${contact.name},
              </p>
              <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px; white-space: pre-wrap;">${message}</p>
              <p style="font-size: 13px; color: #7A8B9C; line-height: 1.6; margin-top: 24px;">
                Best regards,<br />AAPM Congress Team<br />
                <a href="mailto:conference@pepmed.org" style="color: #5B9EA5;">conference@pepmed.org</a>
              </p>
              <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0;" />
              <p style="font-size: 11px; color: #7A8B9C;">
                American Academy of Peptide Medicine · AAPM Congress 2026 · Washington, DC
              </p>
            </div>
          `,
        })
      } catch (emailError) {
        console.error('Email send failed:', emailError)
      }

      return NextResponse.json({ success: true })
    }

    if (action === 'delete') {
      await prisma.contactMessage.delete({ where: { id } })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (error) {
    console.error('Contact action error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
