import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'

// Cancels a Wellness Lounge booking. A cancellation frees the seat, so the
// row goes rather than being flagged — the capacity count is a row count.
export async function DELETE(request, { params }) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  try {
    await prisma.loungeBooking.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Booking not found.' }, { status: 404 })
    }
    console.error('admin lounge delete failed:', error)
    return NextResponse.json({ error: 'Could not cancel the booking.' }, { status: 500 })
  }
}
