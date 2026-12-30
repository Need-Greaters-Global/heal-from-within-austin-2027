import { NextResponse } from 'next/server'
import { matchedPassword } from '@/lib/admin-auth'
import { SESSION_COOKIE, SESSION_SECONDS, createSession } from '@/lib/admin-session'

const cookie = (value, maxAge) => ({
  name: SESSION_COOKIE,
  value,
  maxAge,
  httpOnly: true,
  sameSite: 'strict',
  // Off only for the local preview, which has no https.
  secure: Boolean(process.env.VERCEL),
  path: '/api/admin',
})

// Sign in: the password once, a pass for twelve hours in return. Wrong ones are
// counted in src/proxy.js before they get here.
export async function POST(request) {
  const password = matchedPassword(request)
  if (!password) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const response = NextResponse.json({ success: true })
  response.cookies.set(cookie(createSession(password), SESSION_SECONDS))
  return response
}

// Sign out.
export async function DELETE() {
  const response = NextResponse.json({ success: true })
  response.cookies.set(cookie('', 0))
  return response
}
