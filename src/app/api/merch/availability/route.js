import { NextResponse } from 'next/server'
import { merchAvailability } from '@/lib/merch-orders'

// Stock left per product and size — the storefront fetches this on load and
// again after a "just sold out" refusal. Never cached.
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const availability = await merchAvailability()
    return NextResponse.json(availability, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('merch availability failed:', error)
    return NextResponse.json({ error: 'Could not load stock.' }, { status: 500 })
  }
}
