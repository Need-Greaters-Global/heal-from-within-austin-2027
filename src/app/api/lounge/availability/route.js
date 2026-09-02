import { NextResponse } from 'next/server'
import { loungeAvailability } from '@/lib/lounge-bookings'

// Seats left per slot, both days at once — the booking page fetches this on
// load and again after a "slot just filled" refusal. Never cached: the whole
// point is that the number is current.
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const availability = await loungeAvailability()
    return NextResponse.json(availability, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('lounge availability failed:', error)
    return NextResponse.json({ error: 'Could not load availability.' }, { status: 500 })
  }
}
