import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { clientIp } from '@/lib/client-ip'
import { guessGuard, refusal } from '@/lib/guess-guard'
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

// This list also opens with the panel's password, so it is a second place to
// guess that password.
const judge = guessGuard()

export async function GET(request) {
  const refused = refusal(
    judge(clientIp(request.headers), request.headers.get('authorization'), () => isLoungeTeamAuthorized(request)),
  )
  if (refused) return refused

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
