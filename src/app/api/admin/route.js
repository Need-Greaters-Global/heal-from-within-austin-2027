import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authLimiter } from '@/lib/rate-limit'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { invitedVia } from '@/lib/invite-format'

// Sponsorship is priced by tier name, because SponsorInquiry carries no amount
// column. Any tier missing from this map is worth 0, which is how six real
// Exhibit Sponsors were reporting as no revenue at all: the tier shipped and
// the map was never updated. Add the tier here whenever a new one goes on sale.
const TIER_AMOUNTS = {
  Platinum: 2500000,
  Gold: 1500000,
  Silver: 750000,
  'Exhibit Sponsor': 350000,
}

export async function GET(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = authLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many attempts' }, { status: 429 })
  }

  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [
    registrations,
    contacts,
    sponsors,
    totalPaid,
    roleCounts,
  ] = await Promise.all([
    prisma.registration.findMany({
      orderBy: { createdAt: 'desc' },
      // Which invitation seated a comped guest, so the dashboard can show at a
      // glance who walked in on a link. Resolved to a display string below and
      // then dropped: a link's `code` is an internal value nobody was ever
      // shown, and there is no reason for it to reach a browser.
      include: {
        inviteCode: { select: { label: true, code: true, linkPath: true } },
      },
    }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.sponsorInquiry.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.registration.count({ where: { paymentStatus: 'paid' } }),
    prisma.registration.groupBy({
      by: ['role'],
      _count: { role: true },
      where: { paymentStatus: 'paid' },
    }),
  ])

  // `inviteCode` goes no further than this function.
  const registrationRows = registrations.map(({ inviteCode, ...registration }) => ({
    ...registration,
    invitedVia: invitedVia(inviteCode),
    invitationLabel: inviteCode?.label || '',
  }))

  const registrationRevenue = registrations
    .filter((r) => r.paymentStatus === 'paid')
    .reduce((sum, r) => sum + r.amount, 0)

  // Headcount has three distinct populations and they must never be collapsed.
  // `pending` used to be computed as "everything that is not paid", which swept
  // every comped guest into it: 167 comps read as 167 abandoned checkouts and
  // the 2 real abandoned checkouts were invisible inside that number.
  //
  // `paid` is also not the same as "people who paid". Exhibit sponsor badges and
  // the occasional zero-priced seat carry paymentStatus 'paid' with amount 0, so
  // the row count runs ahead of the number of buyers. Both are reported.
  const compedRegistrations = registrations.filter((r) => r.paymentStatus === 'comp').length
  const pendingRegistrations = registrations.filter((r) => r.paymentStatus === 'pending').length
  const payingRegistrations = registrations.filter(
    (r) => r.paymentStatus === 'paid' && r.amount > 0,
  ).length
  // Anything that is not paid, comp or pending, so a status added later shows up
  // as a number somebody can ask about instead of silently landing in pending.
  const otherRegistrations =
    registrations.length - totalPaid - compedRegistrations - pendingRegistrations

  const sponsorRevenue = sponsors
    .filter((s) => s.status === 'paid')
    .reduce((sum, s) => sum + (TIER_AMOUNTS[s.tier] || 0), 0)

  const totalRevenue = registrationRevenue + sponsorRevenue

  // Waitlist lives in the shared DB (coming-soon site) but is not a Prisma
  // model, so query it directly. Tolerate the table being absent.
  let waitlist = []
  try {
    waitlist = await prisma.$queryRaw`
      SELECT id, name, email, source, audience, created_at AS "createdAt"
      FROM waitlist_subscribers
      WHERE unsubscribed_at IS NULL
      ORDER BY created_at DESC`
  } catch {
    waitlist = []
  }

  const daily = {}
  for (const reg of registrations.filter((r) => r.paymentStatus === 'paid')) {
    const day = reg.createdAt.toISOString().split('T')[0]
    daily[day] = (daily[day] || 0) + 1
  }

  return NextResponse.json({
    stats: {
      totalRegistrations: registrations.length,
      // Rows with paymentStatus 'paid'. Includes zero-amount comp-style badges,
      // so it is the right denominator for the paid-role breakdown and the wrong
      // number to call "people who paid". Use payingRegistrations for that.
      paidRegistrations: totalPaid,
      payingRegistrations,
      compedRegistrations,
      pendingRegistrations,
      otherRegistrations,
      totalRevenue,
      registrationRevenue,
      sponsorRevenue,
      paidSponsors: sponsors.filter((s) => s.status === 'paid').length,
      totalContacts: contacts.length,
      totalSponsors: sponsors.length,
      totalWaitlist: waitlist.length,
    },
    roleCounts: roleCounts.map((r) => ({ role: r.role, count: r._count.role })),
    dailyRegistrations: Object.entries(daily).map(([date, count]) => ({ date, count })),
    registrations: registrationRows,
    contacts,
    sponsors,
    waitlist,
  })
}
