import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import { getTicket } from '@/lib/tickets'
import { releaseInviteCode } from '@/lib/invite'
import { normalizeEmail, normalizeName } from '@/lib/registrant-identity'

// Editing and removing registrations from the admin dashboard.
//
// PATCH  — correct the details on a registration
// DELETE — remove one entirely
//
// Registrations arrive from a form filled in by a stranger under time
// pressure, so they contain typos: a misspelt surname on a badge, an email
// with a missing letter that bounced the confirmation, the wrong tier picked
// from a dropdown. Until now the only way to fix any of that was to open the
// database directly.

// What a registrant can be. Mirrors the dropdown on /register; kept as a list
// so a typo in the request cannot invent a role the dashboard cannot chart.
const ROLES = CONFERENCE.audiences.map((a) => a.id)

// Deliberately only the three the rest of the app already understands.
// `isSettled()` in src/lib/registration-status.js decides from this whether a
// row is a real registration or an abandoned draft, and the revenue tab counts
// from it — inventing a fourth value here would change both silently.
const PAYMENT_STATUSES = ['pending', 'paid', 'comp']

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function PATCH(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const { id } = body

  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const existing = await prisma.registration.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: 'That registration no longer exists.' }, { status: 404 })
  }

  const data = {}

  if (body.firstName !== undefined || body.lastName !== undefined) {
    const firstName = normalizeName(body.firstName ?? existing.firstName)
    const lastName = normalizeName(body.lastName ?? existing.lastName)
    if (!firstName || !lastName) {
      return NextResponse.json({ error: 'First and last name are both required.' }, { status: 400 })
    }
    data.firstName = firstName
    data.lastName = lastName
  }

  if (body.email !== undefined) {
    const email = normalizeEmail(body.email)
    if (!EMAIL.test(email)) {
      return NextResponse.json({ error: 'That is not a valid email address.' }, { status: 400 })
    }
    data.email = email
  }

  if (body.organization !== undefined) {
    data.organization = String(body.organization ?? '').trim() || null
  }

  if (body.role !== undefined) {
    if (!ROLES.includes(body.role)) {
      return NextResponse.json({ error: 'That is not a role we recognise.' }, { status: 400 })
    }
    data.role = body.role
  }

  if (body.ticketType !== undefined) {
    if (!getTicket(body.ticketType)) {
      return NextResponse.json({ error: 'That is not a registration type we recognise.' }, { status: 400 })
    }
    data.ticketType = body.ticketType
  }

  if (body.paymentStatus !== undefined) {
    if (!PAYMENT_STATUSES.includes(body.paymentStatus)) {
      return NextResponse.json({ error: 'That is not a payment status we recognise.' }, { status: 400 })
    }
    data.paymentStatus = body.paymentStatus
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'Nothing to change.' }, { status: 400 })
  }

  try {
    const updated = await prisma.registration.update({ where: { id }, data })
    return NextResponse.json({ registration: updated })
  } catch (error) {
    // The unique index is (email, firstName, lastName) — one badge per person,
    // not per inbox. Correcting a name into one that already exists at that
    // address means this person is in the table twice; say which problem it is
    // rather than "something went wrong".
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Someone with that name is already registered at that email address. If this is a duplicate, delete the other row instead.' },
        { status: 409 }
      )
    }
    console.error('registration update failed:', error)
    return NextResponse.json({ error: 'Could not save that change.' }, { status: 500 })
  }
}

export async function DELETE(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, confirmPaid } = await request.json().catch(() => ({}))
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const existing = await prisma.registration.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: 'That registration no longer exists.' }, { status: 404 })
  }

  // Deleting a paid row destroys this side's only record of a real charge —
  // Stripe keeps its own, but nothing here would show that the money arrived,
  // and refunds are not issued by this button. It takes a second, explicit yes.
  if (existing.paymentStatus === 'paid' && !confirmPaid) {
    return NextResponse.json(
      {
        error: 'This registration was paid for. Deleting it removes our record of the payment and does NOT refund the card — issue any refund in Stripe first.',
        needsPaidConfirmation: true,
      },
      { status: 409 }
    )
  }

  await prisma.registration.delete({ where: { id } })

  // A comped guest who is removed was holding a seat on an invitation. Hand it
  // back, or a 50-seat link quietly becomes a 49-seat one every time a test
  // registration or a duplicate is cleaned up.
  if (existing.inviteCodeId) {
    await releaseInviteCode(existing.inviteCodeId)
  }

  return NextResponse.json({
    deleted: true,
    seatReturned: Boolean(existing.inviteCodeId),
  })
}
