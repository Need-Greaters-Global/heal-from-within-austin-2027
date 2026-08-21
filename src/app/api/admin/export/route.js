import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { formatCode } from '@/lib/invite-format'

// How a comped guest got in, in the form they would recognise: the address
// they opened, or the code they were sent. Empty for anyone who paid — and for
// the handful comped with the legacy shared code, which predates this column
// and left no row to point at.
function invitedVia(inviteCode) {
  if (!inviteCode) return ''
  if (inviteCode.linkPath) return `/invite/${inviteCode.linkPath}`
  return formatCode(inviteCode.code)
}

export async function GET(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const registrations = await prisma.registration.findMany({
    orderBy: { createdAt: 'desc' },
    // Which invitation seated a comped guest. `code` is selected for typed
    // codes only in the sense that it is what the guest was actually handed;
    // for a link row the code is an internal value nobody was ever shown, so
    // invitedVia() prints the address instead.
    include: {
      inviteCode: { select: { label: true, code: true, linkPath: true } },
    },
  })

  const headers = [
    'First Name', 'Last Name', 'Email', 'Organization', 'Role',
    'Ticket Type', 'Payment Status', 'Amount',
    'Eligibility', 'Verified Via', 'Verification Note',
    'Invited Via', 'Invitation For', 'Date',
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
    invitedVia(r.inviteCode),
    r.inviteCode?.label || '',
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
