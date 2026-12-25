import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { cleanSpeaker } from '@/lib/speakers'
import { ADMIN_FIELDS, SPEAKER_ORDER, refreshSpeakers } from '@/lib/speakers-db'

const fail = (error, status) => NextResponse.json({ error }, { status })

// Every method goes through here: the password first, then one place that turns
// a missing row and an unexpected failure into an answer.
const guarded = (handler) => async (request) => {
  if (!isAdminAuthorized(request)) return fail('Unauthorized', 401)
  try {
    return await handler(request)
  } catch (error) {
    if (error.code === 'P2025') return fail('That speaker no longer exists. Reload the page.', 404)
    console.error('Speaker change failed:', error)
    return fail('Something went wrong. Nothing was saved.', 500)
  }
}

export const GET = guarded(async () => {
  const speakers = await prisma.speaker.findMany({ orderBy: SPEAKER_ORDER, select: ADMIN_FIELDS })
  return NextResponse.json({ speakers })
})

// A new speaker goes to the end of the list, unpublished.
export const POST = guarded(async (request) => {
  const { data, error } = cleanSpeaker(await request.json().catch(() => null))
  if (error) return fail(error, 400)

  const last = await prisma.speaker.aggregate({ _max: { position: true } })
  const speaker = await prisma.speaker.create({
    data: { ...data, position: (last._max.position ?? -1) + 1 },
    select: ADMIN_FIELDS,
  })
  return NextResponse.json({ speaker }, { status: 201 })
})

// Three changes: { order: [ids] }, { id, published }, or { id, ...fields }.
export const PATCH = guarded(async (request) => {
  const body = await request.json().catch(() => null)

  if (Array.isArray(body?.order)) {
    const ids = body.order
    const known = await prisma.speaker.count({ where: { id: { in: ids.map(String) } } })
    const total = await prisma.speaker.count()
    if (new Set(ids).size !== ids.length || known !== ids.length || total !== ids.length) {
      return fail('The list has changed since you opened it. Reload the page.', 409)
    }
    await prisma.$transaction(
      ids.map((id, position) => prisma.speaker.update({ where: { id }, data: { position } })),
    )
    refreshSpeakers()
    return NextResponse.json({ success: true })
  }

  if (typeof body?.id !== 'string') return fail('Missing speaker.', 400)

  let data
  if (typeof body.published === 'boolean') {
    data = { published: body.published }
  } else {
    const cleaned = cleanSpeaker(body)
    if (cleaned.error) return fail(cleaned.error, 400)
    data = cleaned.data
  }

  const speaker = await prisma.speaker.update({ where: { id: body.id }, data, select: ADMIN_FIELDS })
  refreshSpeakers()
  return NextResponse.json({ speaker })
})

export const DELETE = guarded(async (request) => {
  const body = await request.json().catch(() => null)
  if (typeof body?.id !== 'string') return fail('Missing speaker.', 400)
  await prisma.speaker.delete({ where: { id: body.id }, select: { id: true } })
  refreshSpeakers()
  return NextResponse.json({ success: true })
})
