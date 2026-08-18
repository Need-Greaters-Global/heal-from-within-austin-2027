import { NextResponse } from 'next/server'
import { apiLimiter } from '@/lib/rate-limit'
import { isAdminAuthorized } from '@/lib/admin-auth'

// Proxies the conference app's announcement API so the dashboard can send
// app push notifications behind the same admin login. The app's STAFF_KEY
// stays server-side here — it never reaches the browser.
const APP_API_URL = process.env.CONFERENCE_APP_URL || 'https://conference-app-ngg.vercel.app'

function guard(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = apiLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many attempts' }, { status: 429 })
  }
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  return null
}

export async function GET(request) {
  const denied = guard(request)
  if (denied) return denied

  try {
    const res = await fetch(`${APP_API_URL}/api/announcements`, { cache: 'no-store' })
    const json = await res.json()
    if (!res.ok || !json.success) {
      throw new Error(json.error || `app API responded ${res.status}`)
    }
    return NextResponse.json({ announcements: json.data })
  } catch (error) {
    console.error('app announcements fetch failed:', error)
    return NextResponse.json({ error: 'Could not reach the conference app API' }, { status: 502 })
  }
}

export async function POST(request) {
  const denied = guard(request)
  if (denied) return denied

  if (!process.env.CONFERENCE_STAFF_KEY) {
    return NextResponse.json(
      { error: 'CONFERENCE_STAFF_KEY is not configured on this deployment' },
      { status: 503 },
    )
  }

  const { title, body } = await request.json().catch(() => ({}))
  const cleanTitle = typeof title === 'string' ? title.trim() : ''
  const cleanBody = typeof body === 'string' ? body.trim() : ''
  // Mirrors the conference app API's own zod limits so a too-long message
  // fails here with a clear error instead of a generic 502.
  if (!cleanTitle || !cleanBody || cleanTitle.length > 120 || cleanBody.length > 1000) {
    return NextResponse.json(
      { error: 'Title (max 120 chars) and message (max 1000 chars) are both required' },
      { status: 400 },
    )
  }

  try {
    const res = await fetch(`${APP_API_URL}/api/announcements`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-staff-key': process.env.CONFERENCE_STAFF_KEY,
      },
      body: JSON.stringify({ title: cleanTitle, body: cleanBody }),
    })
    const json = await res.json()
    if (!res.ok || !json.success) {
      return NextResponse.json(
        { error: json.error || 'The conference app rejected the announcement' },
        { status: 502 },
      )
    }
    // { announcement, push: { sent, pruned } | { sent: 0, error } }
    return NextResponse.json(json.data)
  } catch (error) {
    console.error('app announcement publish failed:', error)
    return NextResponse.json({ error: 'Could not reach the conference app API' }, { status: 502 })
  }
}
