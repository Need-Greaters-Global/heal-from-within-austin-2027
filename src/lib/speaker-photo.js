import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Sends the photograph of the one speaker `where` matches, or a 404.
export async function photoResponse(where, cacheControl) {
  try {
    const speaker = await prisma.speaker.findFirst({
      where,
      select: { photo: true, photoType: true },
    })
    if (!speaker?.photo) return new NextResponse(null, { status: 404 })
    return new NextResponse(speaker.photo, {
      headers: {
        'Content-Type': speaker.photoType,
        'Cache-Control': cacheControl,
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    console.error('Speaker photo could not be read:', error)
    return new NextResponse(null, { status: 500 })
  }
}
