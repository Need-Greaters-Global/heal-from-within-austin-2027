import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { STATUS } from '@/lib/verification'

const ALLOWED = [STATUS.AUTO_APPROVED, STATUS.REJECTED, STATUS.PENDING]

// Manual approve / reject for registrations the automated checks held back.
export async function PATCH(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id, status } = await request.json().catch(() => ({}))

  if (!id || !ALLOWED.includes(status)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  try {
    const registration = await prisma.registration.update({
      where: { id },
      data: {
        verificationStatus: status,
        reviewedAt: new Date(),
        verifiedAt: status === STATUS.AUTO_APPROVED ? new Date() : null,
      },
    })
    return NextResponse.json({ registration })
  } catch {
    return NextResponse.json({ error: 'Registration not found' }, { status: 404 })
  }
}
