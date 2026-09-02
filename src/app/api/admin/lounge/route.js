import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { loungeAvailability } from '@/lib/lounge-bookings'

// The Wellness Lounge list for /admin — every booking, plus the per-slot
// counts so the tab can show how full each day is. Agentis gets this as a
// CSV export from the tab, not as a login of their own.
export async function GET(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const [bookings, availability] = await Promise.all([
      prisma.loungeBooking.findMany({ orderBy: [{ day: 'asc' }, { slot: 'asc' }, { createdAt: 'asc' }] }),
      loungeAvailability(),
    ])
    return NextResponse.json({ bookings, ...availability })
  } catch (error) {
    console.error('admin lounge list failed:', error)
    return NextResponse.json({ error: 'Could not load bookings.' }, { status: 500 })
  }
}
