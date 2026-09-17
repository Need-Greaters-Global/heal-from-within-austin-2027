import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { loungeTeamLimiter } from '@/lib/rate-limit'
import { isLoungeTeamAuthorized } from '@/lib/lounge-team-auth'
import { isWaiverSigned } from '@/lib/lounge-waiver'

// The clinical team's day-of list: who is booked, for what, when, and whether
// the waiver is signed — the full field list from Sara's Sep 3 2026 scope
// ("that is the full field list unless the provider asks for more"). Phone
// and email are included so the team can reach a no-show.
//
// Sep 17 2026 (Sara by text, day one): the provider asked for more — "they
// actually would like to look at the intake forms", the list only said
// "completed". So each row now also carries what the attendee actually
// submitted: the free-text note, organization, and which consent text was
// signed (version), so the page can show the signed form itself.
export const dynamic = 'force-dynamic'

export async function GET(request) {
  if (!isLoungeTeamAuthorized(request)) {
    // Wrong passwords are what the limiter counts, so a shared clinic address
    // refreshing the list all day never trips it.
    const ip = request.headers.get('x-forwarded-for') || 'unknown'
    const { success } = loungeTeamLimiter(ip)
    return NextResponse.json(
      { error: success ? 'Unauthorized' : 'Too many attempts. Please wait a minute.' },
      { status: success ? 401 : 429 },
    )
  }

  try {
    const rows = await prisma.loungeBooking.findMany({
      orderBy: [{ day: 'asc' }, { slot: 'asc' }, { lastName: 'asc' }],
      select: {
        id: true, day: true, slot: true, service: true, addons: true,
        firstName: true, lastName: true, email: true, phone: true, organization: true, notes: true,
        waiverAcceptedAt: true, waiverSignature: true, waiverVersion: true,
      },
    })
    const bookings = rows.map((b) => ({ ...b, waiverSigned: isWaiverSigned(b) }))
    return NextResponse.json({ bookings }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('lounge team list failed:', error)
    return NextResponse.json({ error: 'Could not load the list.' }, { status: 500 })
  }
}
