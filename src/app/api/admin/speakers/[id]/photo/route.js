import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { imageType, PHOTO_MAX_BYTES } from '@/lib/speakers'
import { ADMIN_FIELDS, refreshSpeakers } from '@/lib/speakers-db'
import { photoResponse } from '@/lib/speaker-photo'

const fail = (error, status) => NextResponse.json({ error }, { status })

// The panel's own copy of a picture, which has to work before the speaker is
// published. The public address refuses those.
export async function GET(request, { params }) {
  if (!isAdminAuthorized(request)) return fail('Unauthorized', 401)
  const { id } = await params
  return photoResponse({ id }, 'private, no-store')
}

export async function PUT(request, { params }) {
  if (!isAdminAuthorized(request)) return fail('Unauthorized', 401)
  if (Number(request.headers.get('content-length')) > PHOTO_MAX_BYTES) {
    return fail('That picture is too large.', 413)
  }
  const { id } = await params

  try {
    const bytes = new Uint8Array(await request.arrayBuffer())
    if (bytes.length > PHOTO_MAX_BYTES) return fail('That picture is too large.', 413)
    const photoType = imageType(bytes)
    if (!photoType) return fail('Use a JPEG, PNG or WebP picture.', 415)

    const speaker = await prisma.speaker.update({
      where: { id },
      data: { photo: bytes, photoType, photoUpdatedAt: new Date() },
      select: ADMIN_FIELDS,
    })
    refreshSpeakers()
    return NextResponse.json({ speaker })
  } catch (error) {
    if (error.code === 'P2025') return fail('That speaker no longer exists. Reload the page.', 404)
    console.error('Speaker photo failed:', error)
    return fail('The picture could not be saved.', 500)
  }
}

export async function DELETE(request, { params }) {
  if (!isAdminAuthorized(request)) return fail('Unauthorized', 401)
  const { id } = await params
  try {
    const speaker = await prisma.speaker.update({
      where: { id },
      data: { photo: null, photoType: null, photoUpdatedAt: null },
      select: ADMIN_FIELDS,
    })
    refreshSpeakers()
    return NextResponse.json({ speaker })
  } catch (error) {
    if (error.code === 'P2025') return fail('That speaker no longer exists. Reload the page.', 404)
    console.error('Speaker photo removal failed:', error)
    return fail('The picture could not be removed.', 500)
  }
}
