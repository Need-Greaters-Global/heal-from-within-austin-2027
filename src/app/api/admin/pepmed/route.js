import { NextResponse } from 'next/server'
import { apiLimiter } from '@/lib/rate-limit'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { pepmedQuery, isPepmedConfigured } from '@/lib/pepmed-db'

// Dinner RSVPs and PCAC hearing signups, read live from pepmed.org's database.
// Kept out of /api/admin because that response is the whole dashboard: a slow
// or unreachable cross-region query must not hold up the registration numbers.

// Deliberately not authLimiter. That bucket is five a minute and is spent on
// the dashboard's own load; sharing it would let ordinary tab-switching lock
// an admin out of their own panel. The bearer check below is the real gate.

const DINNER_SQL = `
  SELECT id, event, "firstName", "lastName", email, phone, title, organization,
         role, dietary, notes, status, "plusOne", "plusOneName", "createdAt"
  FROM "EventRsvp"
  WHERE status <> 'cancelled'
  ORDER BY "createdAt" DESC`

const HEARING_SQL = `
  SELECT id, name, email, phone, "smsConsent", "consentAt", status, "createdAt"
  FROM "HearingSignup"
  WHERE status <> 'removed'
  ORDER BY "createdAt" DESC`

export async function GET(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = apiLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!isPepmedConfigured()) {
    return NextResponse.json({
      configured: false,
      dinnerRsvps: [],
      hearingSignups: [],
      error: 'PEPMED_ORG_DATABASE_URL is not set, so pepmed.org form data cannot be read.',
    })
  }

  try {
    const [dinnerRsvps, hearingSignups] = await Promise.all([
      pepmedQuery(DINNER_SQL),
      pepmedQuery(HEARING_SQL),
    ])

    return NextResponse.json({ configured: true, dinnerRsvps, hearingSignups })
  } catch (error) {
    // The message can name a host and a database, so it stays in the logs.
    console.error('Failed to read pepmed.org form data:', error)
    return NextResponse.json({
      configured: true,
      dinnerRsvps: [],
      hearingSignups: [],
      error: 'Could not reach the pepmed.org database.',
    })
  }
}
