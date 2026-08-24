import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import { apiLimiter } from '@/lib/rate-limit'

// Set membership for pepmed.org's email campaigns: "has this subscriber
// already registered for the congress?" The academy site drops matches from a
// campaign audience so people who already hold a ticket stop receiving the
// register-now emails.
//
// The answer is a list of SHA-256 hashes rather than addresses. Deduplication
// only needs to compare, never to read, and a hash list is useless to anyone
// who gets hold of it: it cannot be mailed, sold, or turned back into an
// attendee roster. The caller hashes its own subscribers the same way and
// intersects. Addresses are normalized (trimmed, lowercased) on both sides
// before hashing or the two would never line up.
//
// Auth is PEPMED_SYNC_SECRET, deliberately NOT the admin password that
// /api/admin/* accepts. This runs unattended on a schedule a human never sees,
// so it must be rotatable on its own, and a machine credential sitting in
// another project's environment should never open the admin dashboard.

// Registrations that have actually converted. 'pending' is somebody who opened
// Stripe and did not finish, which is exactly who the campaign should still be
// reaching, so they stay in the audience.
const REGISTERED_STATUSES = ['paid', 'comp']

const hashEmail = (email) =>
  crypto.createHash('sha256').update(String(email || '').trim().toLowerCase()).digest('hex')

function isSyncAuthorized(request) {
  const secret = process.env.PEPMED_SYNC_SECRET
  if (!secret) return false

  const header = request.headers.get('authorization') || ''
  const provided = header.startsWith('Bearer ') ? header.slice(7) : header
  if (!provided) return false

  const a = Buffer.from(provided)
  const b = Buffer.from(secret)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export async function GET(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = apiLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  // An unset secret fails closed. Returning the list because nobody configured
  // the credential would be the one bug worth avoiding here.
  if (!isSyncAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const rows = await prisma.registration.findMany({
      where: { paymentStatus: { in: REGISTERED_STATUSES } },
      select: { email: true },
    })

    // A shared clinic mailbox can appear on several registrations; the caller
    // only needs it once.
    const hashes = [...new Set(rows.map((r) => hashEmail(r.email)).filter(Boolean))]

    return NextResponse.json(
      { algorithm: 'sha256', count: hashes.length, hashes },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (error) {
    console.error('Failed to list registration email hashes:', error)
    return NextResponse.json({ error: 'Could not read registrations.' }, { status: 500 })
  }
}
