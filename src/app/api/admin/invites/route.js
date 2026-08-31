import { NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { generateCode, normalizeCode, isLegacySharedCode, normalizeLogoPath } from '@/lib/invite'

const MAX_BATCH = 50

// Invitation codes, from the admin dashboard.
//
// GET    — every code with its usage and who redeemed it
// POST   — cut one or more new codes
// PATCH  — disable (or re-enable) a code, or set its sponsor logo
//
// Codes are never deleted: a disabled code keeps its redemption history, which
// is the whole point of moving off the single shared secret.
export async function GET(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const codes = await prisma.inviteCode.findMany({
    // Invitation links live in the same table but are a different object with
    // a different door — they have their own tab, and their generated code is
    // never meant to be seen or typed. See /api/admin/invite-links.
    where: { linkPath: null },
    orderBy: { createdAt: 'desc' },
    include: {
      redemptions: {
        select: { id: true, firstName: true, lastName: true, email: true, createdAt: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  return NextResponse.json({
    codes,
    // Surfaced so the shared code that predates this table can't be forgotten
    // about — it is unlimited and unrevocable while it stays set.
    legacySharedCodeActive: Boolean(process.env.SPECIAL_INVITE_CODE),
  })
}

export async function POST(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { label, count = 1, maxUses = 1, expiresAt, percentOff, customCode, logo } = await request.json().catch(() => ({}))

  const howMany = Math.min(Math.max(parseInt(count, 10) || 1, 1), MAX_BATCH)
  const uses = Math.max(parseInt(maxUses, 10) || 1, 1)

  // Blank means a comp code (the default); a number makes every code in the
  // batch a percent discount instead. 100% off is a comp code, not a
  // discount — leave the field blank for that. Number(), not parseInt(): the
  // admin typing "25%" or "1e3" should hear about it, not get a silent 25 or 1.
  let discountPercent = null
  if (percentOff != null && String(percentOff).trim() !== '') {
    discountPercent = Number(String(percentOff).trim())
    if (!Number.isInteger(discountPercent) || discountPercent < 1 || discountPercent > 99) {
      return NextResponse.json({ error: 'Discount must be a whole number between 1 and 99.' }, { status: 400 })
    }
  }

  // A memorable marketing code ("EmpowerPeptide") instead of a generated one.
  // Normalized like everything a guest types, so case, spaces and dashes
  // never matter. Necessarily a single code — a batch can't share one string.
  // Minimum 8 characters: /api/verify-invite is rate limited on the promise
  // that codes aren't guessable, and a 4-character word doesn't keep it.
  let vanity = null
  if (customCode != null && String(customCode).trim() !== '') {
    vanity = normalizeCode(customCode)
    if (!/^[A-Z0-9]{8,32}$/.test(vanity)) {
      return NextResponse.json(
        { error: 'Custom codes must be 8–32 letters and numbers (spaces and dashes are ignored).' },
        { status: 400 }
      )
    }
    // The legacy shared code is checked BEFORE the table on redemption, and it
    // comps a full ticket. A discount code that collides with it would grant
    // free registrations, not 25% off — refuse the collision outright.
    if (isLegacySharedCode(vanity)) {
      return NextResponse.json(
        { error: 'That code collides with the legacy shared invitation code (SPECIAL_INVITE_CODE). Choose another.' },
        { status: 409 }
      )
    }
    if (howMany > 1) {
      return NextResponse.json(
        { error: 'A custom code is a single code — leave "How many" at 1.' },
        { status: 400 }
      )
    }
  }

  let expiry = null
  if (expiresAt) {
    expiry = new Date(expiresAt)
    if (Number.isNaN(expiry.getTime())) {
      return NextResponse.json({ error: 'Invalid expiry date.' }, { status: 400 })
    }
  }

  const logoPath = normalizeLogoPath(logo)
  if (!logoPath.ok) {
    return NextResponse.json({ error: logoPath.error }, { status: 400 })
  }

  const created = []
  for (let i = 0; i < howMany; i++) {
    // Retry on the astronomically unlikely collision rather than failing the
    // whole batch.
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = vanity || generateCode(randomBytes)
      try {
        created.push(await prisma.inviteCode.create({
          data: {
            code: normalizeCode(code),
            label: label?.trim() || null,
            maxUses: uses,
            percentOff: discountPercent,
            expiresAt: expiry,
            logo: logoPath.value,
          },
        }))
        break
      } catch (error) {
        // A custom code that already exists is a real answer, not a retry.
        if (vanity && error.code === 'P2002') {
          return NextResponse.json({ error: `The code ${vanity} already exists.` }, { status: 409 })
        }
        if (error.code !== 'P2002' || attempt === 4) throw error
      }
    }
  }

  return NextResponse.json({ created })
}

export async function PATCH(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const { id } = body

  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  // Only fields the caller actually sent are written. This matters more than
  // it looks: `disabled` used to be read unconditionally, so any PATCH that
  // omitted it wrote `disabledAt: null` and silently un-revoked the code.
  // Sending a logo must not restore a revoked code as a side effect.
  const data = {}

  if ('disabled' in body) {
    data.disabledAt = body.disabled ? new Date() : null
  }

  if ('logo' in body) {
    const logoPath = normalizeLogoPath(body.logo)
    if (!logoPath.ok) {
      return NextResponse.json({ error: logoPath.error }, { status: 400 })
    }
    data.logo = logoPath.value
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 })
  }

  try {
    const updated = await prisma.inviteCode.update({ where: { id }, data })
    return NextResponse.json({ code: updated })
  } catch (error) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'That code no longer exists.' }, { status: 404 })
    }
    throw error
  }
}
