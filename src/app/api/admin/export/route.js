import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'

export async function GET(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const registrations = await prisma.registration.findMany({
    orderBy: { createdAt: 'desc' },
  })

  const headers = [
    'First Name', 'Last Name', 'Email', 'Organization', 'Role',
    'Ticket Type', 'Payment Status', 'Amount',
    'Eligibility', 'Verified Via', 'Verification Note', 'Date',
  ]
  const rows = registrations.map((r) => [
    r.firstName,
    r.lastName,
    r.email,
    r.organization || '',
    r.role,
    r.ticketType,
    r.paymentStatus,
    `$${(r.amount / 100).toFixed(2)}`,
    r.verificationStatus,
    r.verificationValue || '',
    r.verificationNote || '',
    r.createdAt.toISOString().split('T')[0],
  ])

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="aapm-registrations.csv"',
    },
  })
}
