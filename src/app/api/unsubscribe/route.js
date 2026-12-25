import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { escapeHtml } from '@/lib/escape-html'
import { normalizeEmail, verifyUnsubscribeToken } from '@/lib/unsubscribe'

// The unsubscribe link at the foot of every campaign.
//
// Public and unauthenticated by necessity — the recipient is not logged in to
// anything. The signed token in the link is what stops it being used to
// unsubscribe someone else: it only ever matches the address it was minted for.
//
// GET  — someone clicked the link; answer with a page.
// POST — Gmail's and Outlook's one-click header (RFC 8058) calls this directly.

function page(title, message) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title} | Heal From Within</title>
  </head>
  <body style="margin: 0; background: #E6EBF1; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;">
    <div style="max-width: 520px; margin: 80px auto; padding: 40px; background: #FFFFFF; border: 1px solid #E2E8F0;">
      <p style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.16em; color: #0b2a4a; margin: 0 0 24px;">Heal From Within</p>
      <h1 style="font-size: 20px; color: #1A2B3C; margin: 0 0 16px;">${title}</h1>
      <p style="font-size: 15px; color: #4A5B6C; line-height: 1.7; margin: 0 0 24px;">${message}</p>
      <p style="font-size: 13px; color: #7A8B9C; line-height: 1.6; margin: 0;">
        Questions? <a href="/contact" style="color: #0b2a4a;">Write to us</a>.
      </p>
    </div>
  </body>
</html>`
}

function html(body, status = 200) {
  return new NextResponse(body, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}

async function optOut(request) {
  const params = new URL(request.url).searchParams
  const email = normalizeEmail(params.get('e'))
  const token = params.get('t')

  if (!email || !token || !verifyUnsubscribeToken(email, token)) {
    return { ok: false, email }
  }

  await prisma.emailOptOut.upsert({
    where: { email },
    update: {},
    create: { email, source: params.get('c') || 'campaign' },
  })

  // The coming-soon waitlist keeps its own flag, and its site reads that column
  // rather than this table. Stamp both so the opt-out holds on either side.
  try {
    await prisma.$executeRaw`
      UPDATE waitlist_subscribers
      SET unsubscribed_at = NOW()
      WHERE LOWER(email) = ${email} AND unsubscribed_at IS NULL`
  } catch {
    // Table belongs to the other site; its absence is not the visitor's problem.
  }

  return { ok: true, email }
}

export async function GET(request) {
  try {
    const { ok, email } = await optOut(request)

    if (!ok) {
      return html(page(
        'This link is not valid',
        'It may have been copied incompletely. Write to us from the contact page and we will remove you by hand.'
      ), 400)
    }

    return html(page(
      'You have been unsubscribed',
      `We will not send any further conference announcements to <strong>${escapeHtml(email)}</strong>. If you register for the conference, your confirmation will still reach you.`
    ))
  } catch (error) {
    console.error('Unsubscribe failed:', error)
    return html(page(
      'Something went wrong',
      'We could not process that just now. Please write to us from the contact page and we will remove you by hand.'
    ), 500)
  }
}

// One-click unsubscribe from the mail client's own UI. It expects a bare 200
// and shows the recipient nothing.
export async function POST(request) {
  try {
    const { ok } = await optOut(request)
    return new NextResponse(null, { status: ok ? 200 : 400 })
  } catch (error) {
    console.error('One-click unsubscribe failed:', error)
    return new NextResponse(null, { status: 500 })
  }
}
