import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { notifyLimiter } from '@/lib/rate-limit'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import { sendEmail, notifyAdmins, EMAIL_FROM, ADMIN_TO } from '@/lib/resend'
import { waitlistEmail } from '@/lib/emails/waitlist'
import { unsubscribeUrl } from '@/lib/unsubscribe'
import { clientIp } from '@/lib/client-ip'
import { isRegistrationOpen } from '@/lib/registration-switch'
import { SITE_URL } from '@/lib/site'
import { escapeHtml } from '@/lib/escape-html'

// The announcement list for Heal From Within: both sign-up forms on
// /coming-soon post here, the poster's compact one and the roomy one at the
// foot.
//
// It writes waitlist_subscribers, the same table and the same shape the first
// conference used, so /admin already lists it (Waitlist tab), campaigns can
// already send to it and /api/unsubscribe already stamps its opt-out column.
// Raw SQL for the same reason as those three: the table predates this app's
// Prisma client, and the database fills in id and created_at itself.
//
// Austin has its own database. None of the first conference's rows are in it,
// which is why this tag names this conference rather than continuing the old
// site's "next-congress".
const SOURCE = 'austin-2027'
const MAX = { name: 200, email: 320 }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Who the person says they are. The browser offers a menu; this is the list
// that decides, because a menu is a suggestion and the body of a POST is
// whatever the sender chose to type. Anything not on it is refused rather than
// stored, so the column can be grouped and counted without being cleaned first.
const AUDIENCES = new Set(CONFERENCE.audiences.map((a) => a.id))

// The same list again, as a lookup. The column stores the id, which is what
// a query wants; the email wants the sentence the person actually picked.
const LABELS = new Map(CONFERENCE.audiences.map((a) => [a.id, a.label]))

// A mail outage must not tell the visitor their sign-up failed: the row is
// already written. The links are built on SITE_URL and not on the request, whose
// Origin header is whatever the sender says it is.
async function confirmToVisitor(email) {
  try {
    await sendEmail({
      from: EMAIL_FROM,
      to: email,
      ...waitlistEmail({
        unsubscribeUrl: unsubscribeUrl(SITE_URL, email),
        siteUrl: SITE_URL,
        registrationOpen: await isRegistrationOpen(),
      }),
    })
  } catch (error) {
    console.error('[notify] confirmation email failed (the sign-up was still saved):', error.message)
  }
}

export async function POST(request) {
  const ip = clientIp(request.headers)
  if (!notifyLimiter(ip).success) {
    return NextResponse.json({ error: 'Too many requests. Please try again in a few minutes.' }, { status: 429 })
  }

  let body
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Please enter your name and email.' }, { status: 400 })
  }

  // Honeypot: a field people never see. A bot that fills it gets the same
  // answer a person does, and nothing is stored.
  if (body?.website) return NextResponse.json({ success: true })

  const name = String(body?.name || '').trim()
  const email = String(body?.email || '').trim().toLowerCase()
  const audience = String(body?.audience || '').trim()

  if (!name || !email) {
    return NextResponse.json({ error: 'Please enter your name and email.' }, { status: 400 })
  }
  if (!audience) {
    return NextResponse.json({ error: `${CONFERENCE.audienceLabel} Please choose one.` }, { status: 400 })
  }
  if (!AUDIENCES.has(audience)) {
    return NextResponse.json({ error: 'Please choose one of the options listed.' }, { status: 400 })
  }
  if (name.length > MAX.name || email.length > MAX.email) {
    return NextResponse.json({ error: 'That name or email is too long.' }, { status: 400 })
  }
  if (!EMAIL.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }

  try {
    // Someone already on the list keeps their original row, audience included.
    // Letting a second sign-up overwrite it would let anybody rewrite anybody
    // else's entry by knowing their address, and the first answer is the one
    // they gave unprompted. An earlier unsubscribe is left standing for the
    // same reason. The reply is the same either way, so the form never reveals
    // who is on the list.
    const added = await prisma.$executeRaw`
      INSERT INTO waitlist_subscribers (name, email, source, audience)
      VALUES (${name}, ${email}, ${SOURCE}, ${audience})
      ON CONFLICT (email) DO NOTHING`

    // Only a row that was actually written is worth an email. ON CONFLICT DO
    // NOTHING answers 0 for an address already on the list, and somebody who
    // signs up twice because they forgot is not news — without this check,
    // one impatient visitor could send the same notification all afternoon.
    //
    // The record is in the database and in /admin either way, so notifyAdmins
    // swallows a mail outage rather than telling the visitor their sign-up
    // failed. With ADMIN_EMAIL or RESEND_API_KEY unset it simply logs.
    if (added > 0) {
      const toVisitor = confirmToVisitor(email)
      await notifyAdmins({
        from: EMAIL_FROM,
        to: ADMIN_TO,
        replyTo: email,
        subject: `Announcement list: ${name}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; padding: 20px;">
            <h2 style="font-size: 18px; margin-bottom: 16px;">Someone joined the announcement list</h2>
            <p><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Coming as:</strong> ${escapeHtml(LABELS.get(audience) || audience)}</p>
            <p style="color: #526274; font-size: 13px; margin-top: 20px;">The whole list is in the Waitlist tab of /admin.</p>
          </div>
        `,
      })
      await toVisitor
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[notify] waitlist insert failed:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
