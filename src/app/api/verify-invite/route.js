import { NextResponse } from 'next/server'
import { inviteLimiter } from '@/lib/rate-limit'
import { inspectInviteCode, inviteMessage, INVITE_STATE } from '@/lib/invite'

// Lets the form switch into complimentary mode. Advisory and non-consuming —
// /api/invite-register is what actually spends a use, and it re-checks.
//
// Rate limited hard: without it this endpoint is a free oracle for guessing
// codes that are each worth a $750–1,000 ticket.
export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = inviteLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many attempts. Please wait a minute.' }, { status: 429 })
  }

  const { code } = await request.json().catch(() => ({}))
  const { state, label, percentOff, logo } = await inspectInviteCode(code)

  if (state !== INVITE_STATE.VALID) {
    return NextResponse.json({ valid: false, reason: state, error: inviteMessage(state) })
  }

  // percentOff tells the form which mode the code unlocks: null switches it
  // into complimentary mode, a number keeps it in the paid flow at a discount.
  return NextResponse.json({ valid: true, label: label || null, percentOff: percentOff ?? null, logo: logo || null })
}
