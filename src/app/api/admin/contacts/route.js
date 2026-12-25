import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendEmail, EMAIL_FROM } from '@/lib/resend'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { escapeHtml } from '@/lib/escape-html'
import { CONFERENCE } from '@/components/ComingSoon/conference'

export async function PATCH(request) {
  if (!isAdminAuthorized(request)) {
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

      try {
        await sendEmail({
          from: EMAIL_FROM,
          to: contact.email,
          subject: 'Re: your message to Heal From Within',
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
              <h1 style="font-size: 20px; font-weight: 700; margin-bottom: 24px;">
                Heal From Within
              </h1>
              <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px;">
                Dear ${escapeHtml(contact.name)},
              </p>
              <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin-bottom: 24px; white-space: pre-wrap;">${escapeHtml(message)}</p>
              <p style="font-size: 13px; color: #7A8B9C; line-height: 1.6; margin-top: 24px;">
                Best regards,<br />The Heal From Within team
              </p>
              <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0;" />
              <p style="font-size: 11px; color: #7A8B9C;">
                Heal From Within · ${CONFERENCE.dateline} · ${CONFERENCE.venue.join(', ')}
              </p>
            </div>
          `,
        })
      } catch (emailError) {
        console.error('Email send failed:', emailError)
        return NextResponse.json(
          { error: 'The reply could not be sent, so the message is still marked as unanswered.' },
          { status: 502 }
        )
      }

      // Only once it has really gone out.
      await prisma.contactMessage.update({
        where: { id },
        data: { status: 'replied' },
      })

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
