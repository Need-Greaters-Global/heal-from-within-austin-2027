import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authLimiter } from '@/lib/rate-limit'

const TIER_AMOUNTS = {
  Platinum: 2500000,
  Gold: 1500000,
  Silver: 750000,
}

export async function GET(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = authLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many attempts' }, { status: 429 })
  }

  const auth = request.headers.get('authorization')
  if (auth !== `Bearer ${process.env.ADMIN_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [
    registrations,
    contacts,
    sponsors,
    totalPaid,
    roleCounts,
  ] = await Promise.all([
    prisma.registration.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.sponsorInquiry.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.registration.count({ where: { paymentStatus: 'paid' } }),
    prisma.registration.groupBy({
      by: ['role'],
      _count: { role: true },
      where: { paymentStatus: 'paid' },
    }),
  ])

  const registrationRevenue = registrations
    .filter((r) => r.paymentStatus === 'paid')
    .reduce((sum, r) => sum + r.amount, 0)

  const sponsorRevenue = sponsors
    .filter((s) => s.status === 'paid')
    .reduce((sum, s) => sum + (TIER_AMOUNTS[s.tier] || 0), 0)

  const totalRevenue = registrationRevenue + sponsorRevenue

  const daily = {}
  for (const reg of registrations.filter((r) => r.paymentStatus === 'paid')) {
    const day = reg.createdAt.toISOString().split('T')[0]
    daily[day] = (daily[day] || 0) + 1
  }

  return NextResponse.json({
    stats: {
      totalRegistrations: registrations.length,
      paidRegistrations: totalPaid,
      pendingRegistrations: registrations.length - totalPaid,
      totalRevenue,
      registrationRevenue,
      sponsorRevenue,
      paidSponsors: sponsors.filter((s) => s.status === 'paid').length,
      totalContacts: contacts.length,
      totalSponsors: sponsors.length,
    },
    roleCounts: roleCounts.map((r) => ({ role: r.role, count: r._count.role })),
    dailyRegistrations: Object.entries(daily).map(([date, count]) => ({ date, count })),
    registrations,
    contacts,
    sponsors,
  })
}
