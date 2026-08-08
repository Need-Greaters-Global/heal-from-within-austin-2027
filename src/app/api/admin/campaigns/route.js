import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { isValidAudience, parseAudience, audienceSummary } from '@/lib/campaign-audiences'

// Campaign drafts.
//
// GET    — every campaign, plus each audience with its real recipient count
// POST   — save a new draft
// PATCH  — edit a draft
// DELETE — discard a draft
//
// A campaign that has been sent is frozen: it is the record of what went out,
// so editing or deleting it would rewrite history. Copy it into a new draft
// instead (the dashboard's "Duplicate").

function requireFields({ name, subject, bodyHtml, audience }) {
  if (!name?.trim()) return 'Give the campaign a name.'
  if (!subject?.trim()) return 'A subject line is required.'
  if (!bodyHtml?.trim()) return 'The email body is empty.'
  if (!isValidAudience(audience)) return 'Choose at least one list to send to.'
  return null
}

// Stored in the canonical order and without unknown ids, so what comes back out
// is what the send will actually use.
const canonicalAudience = (value) => parseAudience(value).join(',')

export async function GET(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [campaigns, audiences] = await Promise.all([
    prisma.emailCampaign.findMany({ orderBy: { createdAt: 'desc' } }),
    audienceSummary(),
  ])

  return NextResponse.json({ campaigns, audiences })
}

export async function POST(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const problem = requireFields(body)
  if (problem) return NextResponse.json({ error: problem }, { status: 400 })

  const campaign = await prisma.emailCampaign.create({
    data: {
      name: body.name.trim(),
      subject: body.subject.trim(),
      preheader: body.preheader?.trim() || null,
      bodyHtml: body.bodyHtml,
      audience: canonicalAudience(body.audience),
    },
  })

  return NextResponse.json({ campaign })
}

export async function PATCH(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  if (!body.id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const problem = requireFields(body)
  if (problem) return NextResponse.json({ error: problem }, { status: 400 })

  const existing = await prisma.emailCampaign.findUnique({ where: { id: body.id } })
  if (!existing) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  if (existing.status === 'sent' || existing.status === 'sending') {
    return NextResponse.json(
      { error: 'This campaign has already gone out and can no longer be edited. Duplicate it instead.' },
      { status: 409 }
    )
  }

  const campaign = await prisma.emailCampaign.update({
    where: { id: body.id },
    data: {
      name: body.name.trim(),
      subject: body.subject.trim(),
      preheader: body.preheader?.trim() || null,
      bodyHtml: body.bodyHtml,
      audience: canonicalAudience(body.audience),
      // A failed send leaves the draft editable again; clear the stale error.
      status: 'draft',
      lastError: null,
    },
  })

  return NextResponse.json({ campaign })
}

export async function DELETE(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const id = new URL(request.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const existing = await prisma.emailCampaign.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  if (existing.status === 'sent' || existing.status === 'sending') {
    return NextResponse.json(
      { error: 'Sent campaigns are kept as a record of what went out.' },
      { status: 409 }
    )
  }

  await prisma.emailCampaign.delete({ where: { id } })

  return NextResponse.json({ deleted: id })
}
