import { NextResponse } from 'next/server'
import { apiLimiter } from '@/lib/rate-limit'
import { lookupNpi, namesMatch } from '@/lib/npi'
import { isValidNpiFormat } from '@/lib/verification'

// Live feedback for the registration form. Advisory only — /api/checkout
// re-runs the same lookup and is the decision that counts.
export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = apiLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  const { npi, firstName, lastName } = await request.json().catch(() => ({}))

  if (!isValidNpiFormat(npi)) {
    return NextResponse.json({ state: 'invalid', message: 'Enter a 10-digit NPI number.' })
  }

  const result = await lookupNpi(npi)

  if (!result.ok) {
    return NextResponse.json({
      state: 'unavailable',
      message: 'Could not reach the NPI registry — your registration will be reviewed manually.',
    })
  }

  if (!result.found) {
    return NextResponse.json({ state: 'not-found', message: 'No record found for this NPI.' })
  }

  const who = [`${result.firstName} ${result.lastName}`.trim(), result.credential]
    .filter(Boolean)
    .join(', ')

  const matched =
    namesMatch(lastName, result.lastName) && namesMatch(firstName, result.firstName)

  if (!matched) {
    return NextResponse.json({
      state: 'mismatch',
      message: `This NPI is registered to ${who}. You can continue — we'll review it manually.`,
    })
  }

  return NextResponse.json({
    state: 'verified',
    message: `Verified — ${who}${result.taxonomy ? ` · ${result.taxonomy}` : ''}`,
  })
}
