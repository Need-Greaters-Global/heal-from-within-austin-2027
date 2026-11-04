import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { notifyAdmins, EMAIL_FROM, ADMIN_TO } from '@/lib/resend'
import { contactLimiter, contactIpLimiter } from '@/lib/rate-limit'
import { clientIp } from '@/lib/client-ip'
import { spamReason } from '@/lib/spam-guard'

// Server-side gate for what lands in Postgres and the notification email;
// the website form and the conference app both cap client-side too.
const MAX = { name: 200, email: 320, organization: 300, message: 5000 }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
}

export async function POST(request) {
  // Not the raw x-forwarded-for header: that is caller-supplied, so keying the
  // limiters on it let one sender mint a fresh bucket per request.
  const ip = clientIp(request.headers)

  try {
    const body = await request.json()
    const { name, email, organization, message } = body

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      )
    }

    if (
      String(name).length > MAX.name ||
      String(email).length > MAX.email ||
      String(organization || '').length > MAX.organization ||
      String(message || '').length > MAX.message
    ) {
      return NextResponse.json(
        { error: 'Message is too long' },
        { status: 400 }
      )
    }

    // The form has always checked this in the browser, and nothing checked it
    // here, so anything at all could be stored as a reply-to address.
    if (!EMAIL_RE.test(String(email).trim())) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      )
    }

    // Checked before the rate limiters so a bot cannot spend the allowance of
    // whichever address it is sharing.
    //
    // Answered with the same 200 a real sender gets, and nothing is stored or
    // emailed. Telling a bot it was caught is telling its author which field
    // to change; silence costs a campaign weeks before anyone notices.
    const spam = spamReason(body)
    if (spam) {
      console.warn(`Contact submission dropped as spam (${spam}).`)
      return NextResponse.json({ success: true })
    }

    // Per-sender bucket (ip+email) so a venue full of attendees behind one
    // NAT address don't exhaust each other's quota, with a wider per-IP
    // backstop against one address rotating email addresses.
    const sender = contactLimiter(`${ip}:${String(email).trim().toLowerCase()}`)
    const address = contactIpLimiter(ip)
    if (!sender.success || !address.success) {
      return NextResponse.json({ error: 'Too many requests. Please try again in a few minutes.' }, { status: 429 })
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
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          ${organization ? `<p><strong>Organization:</strong> ${escapeHtml(organization)}</p>` : ''}
          ${message ? `<p><strong>Message:</strong><br/>${escapeHtml(message)}</p>` : '<p><em>No message provided.</em></p>'}
        </div>
      `,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    // Was swallowed silently, which is how a broken contact form stays broken.
    console.error('Contact form submission failed:', error)
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    )
  }
}
