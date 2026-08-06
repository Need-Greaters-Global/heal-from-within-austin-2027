import { NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { generateCode, normalizeCode } from '@/lib/invite'

const MAX_BATCH = 50

// Invitation codes, from the admin dashboard.
//
// GET    — every code with its usage and who redeemed it
// POST   — cut one or more new codes
// PATCH  — disable (or re-enable) a code
//
// Codes are never deleted: a disabled code keeps its redemption history, which
// is the whole point of moving off the single shared secret.
export async function GET(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const codes = await prisma.inviteCode.findMany({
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

  const { label, count = 1, maxUses = 1, expiresAt } = await request.json().catch(() => ({}))

  const howMany = Math.min(Math.max(parseInt(count, 10) || 1, 1), MAX_BATCH)
  const uses = Math.max(parseInt(maxUses, 10) || 1, 1)

  let expiry = null
  if (expiresAt) {
    expiry = new Date(expiresAt)
    if (Number.isNaN(expiry.getTime())) {
      return NextResponse.json({ error: 'Invalid expiry date.' }, { status: 400 })
    }
  }

  const created = []
  for (let i = 0; i < howMany; i++) {
    // Retry on the astronomically unlikely collision rather than failing the
    // whole batch.
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateCode(randomBytes)
      try {
        created.push(await prisma.inviteCode.create({
          data: {
            code: normalizeCode(code),
            label: label?.trim() || null,
            maxUses: uses,
            expiresAt: expiry,
          },
        }))
        break
      } catch (error) {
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

  const { id, disabled } = await request.json().catch(() => ({}))

  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  const updated = await prisma.inviteCode.update({
    where: { id },
    data: { disabledAt: disabled ? new Date() : null },
  })

  return NextResponse.json({ code: updated })
}
