import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { notifyLimiter } from '@/lib/rate-limit'

// "Get notified" on the homepage: the list for the next PepMed Congress.
//
// It writes to waitlist_subscribers, the table the coming-soon site filled
// before PepMed 2026, so the people already on it and everyone who signs up
// now are one list. /admin already shows that table (Waitlist tab), campaigns
// can already send to it, and /api/unsubscribe already stamps its opt-out
// column. Raw SQL for the same reason as those three: the table predates this
// app's Prisma client, and the database fills in id and created_at itself.
const SOURCE = 'next-congress'
const MAX = { name: 200, email: 320 }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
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

  if (!name || !email) {
    return NextResponse.json({ error: 'Please enter your name and email.' }, { status: 400 })
  }
  if (name.length > MAX.name || email.length > MAX.email) {
    return NextResponse.json({ error: 'That name or email is too long.' }, { status: 400 })
  }
  if (!EMAIL.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }

  try {
    // Someone already on the list keeps their original row, and the answer is
    // the same either way, so the form never reveals who is on it. An earlier
    // unsubscribe is left standing on purpose.
    await prisma.$executeRaw`
      INSERT INTO waitlist_subscribers (name, email, source)
      VALUES (${name}, ${email}, ${SOURCE})
      ON CONFLICT (email) DO NOTHING`
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[notify] waitlist insert failed:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
