import { NextResponse } from 'next/server'
import { authLimiter } from '@/lib/rate-limit'
import { isValidInviteCode } from '@/lib/invite'

// Lets the form switch into complimentary mode. Advisory only —
// /api/invite-register re-checks the code before creating anything.
export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = authLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many attempts' }, { status: 429 })
  }

  const { code } = await request.json().catch(() => ({}))

  return NextResponse.json({ valid: isValidInviteCode(code) })
}
