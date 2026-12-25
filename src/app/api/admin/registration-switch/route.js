import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { isRegistrationOpen, openingBlockers, setRegistrationOpen } from '@/lib/registration-switch'

// The waitlist / registration switch in /admin.

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

export async function GET(request) {
  if (!isAdminAuthorized(request)) return unauthorized()
  return NextResponse.json({ open: await isRegistrationOpen(), missing: openingBlockers() })
}

export async function POST(request) {
  if (!isAdminAuthorized(request)) return unauthorized()

  const { open } = await request.json().catch(() => ({}))
  if (typeof open !== 'boolean') {
    return NextResponse.json({ error: 'Say whether registration should be open.' }, { status: 400 })
  }

  const missing = openingBlockers()
  if (open && missing.length > 0) {
    return NextResponse.json({ error: 'Registration cannot open yet.', missing }, { status: 409 })
  }

  try {
    await setRegistrationOpen(open)
  } catch (error) {
    console.error('The registration switch could not be saved:', error)
    return NextResponse.json({ error: 'That could not be saved. Please try again.' }, { status: 500 })
  }

  // The two pages that say whether registration is open. /register itself is
  // drawn fresh on every visit.
  revalidatePath('/coming-soon')
  revalidatePath('/contact')
  return NextResponse.json({ open, missing })
}
