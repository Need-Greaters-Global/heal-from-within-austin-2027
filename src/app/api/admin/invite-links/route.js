import { NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { generateCode, normalizeCode, INVITE_TICKET_ID } from '@/lib/invite'
import { normalizeLinkPath, LINK_PATH_PATTERN, linkUrl } from '@/lib/invite-link-format'
import { validateDomains, serializeDomains } from '@/lib/invite-domains'
import { isInviteOnlyTicket } from '@/lib/tickets'
import { siteUrl } from '@/lib/site-url'

// Invitation links, from the admin dashboard.
//
// GET   — every link, with how many seats are gone and who took them
// POST  — mint a new link
// PATCH — revoke/restore, or change the cap, the domain rule, the tier
//
// PATCH matters more than it looks: the two questions still open when this was
// built — day one or both days, and .gov only or .mil and state domains too —
// are answered by editing a live link, not by a deploy. A link that has
// already been sent can be widened or narrowed without breaking its URL.
//
// Links are never deleted. A revoked link keeps its redemption history, which
// is how anyone later answers "who did we comp, and on whose invitation?".

// One row can only ever seat as many people as the room holds; the guard is
// against a typo (500 for 50), not a policy.
const MAX_CAPACITY = 2000

// The client's own field selection — deliberately not `include: everything`.
// A link row carries a generated `code` that nobody is ever meant to see or
// type; leaving it out of the response keeps the link's URL the only way in.
const LINK_FIELDS = {
  id: true,
  linkPath: true,
  label: true,
  headline: true,
  logo: true,
  maxUses: true,
  usedCount: true,
  requiredDomains: true,
  ticketType: true,
  expiresAt: true,
  disabledAt: true,
  createdAt: true,
  redemptions: {
    select: { id: true, firstName: true, lastName: true, email: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  },
}

export async function GET(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const links = await prisma.inviteCode.findMany({
    where: { NOT: { linkPath: null } },
    orderBy: { createdAt: 'desc' },
    select: LINK_FIELDS,
  })

  // The dashboard builds copyable URLs from this. Derived from the request
  // rather than hardcoded for the same reason campaign links are — see
  // src/lib/site-url.js.
  let baseUrl = ''
  try {
    baseUrl = siteUrl(request)
  } catch {
    baseUrl = ''
  }

  return NextResponse.json({ links, baseUrl })
}

// Shared by POST and PATCH: everything about a link that an admin can set.
// Returns either { error } or the validated column values.
function readSettings(body, { partial }) {
  const data = {}

  if (!partial || body.label !== undefined) {
    data.label = String(body.label ?? '').trim() || null
  }

  if (!partial || body.headline !== undefined) {
    data.headline = String(body.headline ?? '').trim() || null
  }

  if (!partial || body.logo !== undefined) {
    data.logo = String(body.logo ?? '').trim() || null
  }

  if (!partial || body.capacity !== undefined) {
    // Number(), not parseInt(): "50 people" should be rejected, not silently
    // read as 50 — a cap is the whole point of this feature.
    const capacity = Number(String(body.capacity ?? '').trim())
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > MAX_CAPACITY) {
      return { error: `Capacity must be a whole number between 1 and ${MAX_CAPACITY}.` }
    }
    data.maxUses = capacity
  }

  if (!partial || body.domains !== undefined) {
    const check = validateDomains(body.domains)
    if (!check.ok) return { error: check.error }
    data.requiredDomains = serializeDomains(check.domains)
  }

  if (!partial || body.ticketType !== undefined) {
    const ticketType = String(body.ticketType ?? '').trim() || INVITE_TICKET_ID
    // A purchasable tier here would comp a $1,000 ticket on a link anyone
    // holding the URL can open.
    if (!isInviteOnlyTicket(ticketType)) {
      return { error: 'That registration type cannot be given away on an invitation link.' }
    }
    data.ticketType = ticketType
  }

  if (!partial || body.expiresAt !== undefined) {
    const raw = String(body.expiresAt ?? '').trim()
    if (!raw) {
      data.expiresAt = null
    } else {
      const expiry = new Date(raw)
      if (Number.isNaN(expiry.getTime())) return { error: 'Invalid expiry date.' }
      data.expiresAt = expiry
    }
  }

  return { data }
}

export async function POST(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))

  const path = normalizeLinkPath(body.linkPath)
  if (!LINK_PATH_PATTERN.test(path)) {
    return NextResponse.json(
      { error: 'The link address must be 3–48 characters: lowercase letters, numbers and dashes (e.g. capitol-hill).' },
      { status: 400 }
    )
  }

  const { error, data } = readSettings(body, { partial: false })
  if (error) return NextResponse.json({ error }, { status: 400 })

  const taken = await prisma.inviteCode.findUnique({ where: { linkPath: path }, select: { id: true } })
  if (taken) {
    return NextResponse.json({ error: `The address /invite/${path} is already in use.` }, { status: 409 })
  }

  // Every InviteCode needs a code; a link's is generated, never shown, and
  // walled off from the typed-code path in src/lib/invite.js. It exists so a
  // link is one kind of row rather than a second table with its own
  // half-correct copy of the atomic claim.
  let created
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      created = await prisma.inviteCode.create({
        data: { ...data, linkPath: path, code: normalizeCode(generateCode(randomBytes)), percentOff: null },
        select: LINK_FIELDS,
      })
      break
    } catch (err) {
      if (err.code !== 'P2002') throw err

      // Which unique index was hit. Prisma does not always populate
      // `meta.target` under the driver adapters, and getting this wrong is the
      // difference between a clear "that address is taken" and five silent
      // retries ending in a 500 — so when the metadata is missing, ask the
      // database rather than assuming.
      const target = String(err.meta?.target ?? '')
      const pathCollision = target.includes('linkPath')
        || (!target && await prisma.inviteCode.findUnique({ where: { linkPath: path }, select: { id: true } }))

      if (pathCollision) {
        return NextResponse.json({ error: `The address /invite/${path} is already in use.` }, { status: 409 })
      }
      // Only a generated-code collision is worth another go.
      if (attempt === 4) throw err
    }
  }

  let url = null
  try {
    url = linkUrl(siteUrl(request), path)
  } catch {
    url = null
  }

  return NextResponse.json({ link: created, url })
}

export async function PATCH(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const { id, disabled } = body

  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const { error, data } = readSettings(body, { partial: true })
  if (error) return NextResponse.json({ error }, { status: 400 })

  if (disabled !== undefined) {
    data.disabledAt = disabled ? new Date() : null
  }

  // Lowering the cap below what a link has already seated would misreport it
  // as over-subscribed, and re-raising it later would silently re-open a link
  // an organiser believes they closed. Say so instead.
  if (data.maxUses !== undefined) {
    const current = await prisma.inviteCode.findUnique({ where: { id }, select: { usedCount: true, linkPath: true } })
    if (!current || !current.linkPath) {
      return NextResponse.json({ error: 'That invitation link no longer exists.' }, { status: 404 })
    }
    if (data.maxUses < current.usedCount) {
      return NextResponse.json(
        { error: `${current.usedCount} people have already registered on this link — the cap cannot go below that. Revoke it instead to close it.` },
        { status: 400 }
      )
    }
  }

  const updated = await prisma.inviteCode.update({
    where: { id },
    data,
    select: LINK_FIELDS,
  })

  return NextResponse.json({ link: updated })
}
