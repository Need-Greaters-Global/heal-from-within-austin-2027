import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { invitedVia } from '@/lib/invite-format'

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
    'Invited Via', 'Invitation For',
    // Two independent answers to "where did this registration come from".
    // "Invited Via" is the code they typed, which is proof. The UTM columns are
    // where they first arrived from, which is evidence — weaker, because it is
    // lost when someone scans a sponsor's QR on their phone and registers on a
    // laptop later. Read them together, and expect neither to be complete.
    'Source', 'Medium', 'Campaign', 'Content', 'First Touch',
    'Date',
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
    r.utmSource || '',
    r.utmMedium || '',
    r.utmCampaign || '',
    r.utmContent || '',
    r.firstTouchAt ? r.firstTouchAt.toISOString().split('T')[0] : '',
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
