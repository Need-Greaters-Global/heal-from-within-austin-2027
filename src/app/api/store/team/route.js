import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { clientIp } from '@/lib/client-ip'
import { guessGuard, refusal } from '@/lib/guess-guard'
import { isShopTeamAuthorized } from '@/lib/shop-team-auth'

// The Pop-Up Shop booth's list (Sara, Sep 17 2026): every paid order with its
// pickup code and items, so whoever mans the booth can match the code on an
// attendee's receipt and hand the goods over. Unpaid rows stay out — they are
// abandoned carts, not purchases. PATCH stamps or clears collection; the
// full order management (removing unpaid holds, stock) stays in /admin.

export const dynamic = 'force-dynamic'

// This list also opens with the panel's password, so it is a second place to
// guess that password.
const judge = guessGuard()

function denied(request) {
  return refusal(
    judge(clientIp(request.headers), request.headers.get('authorization'), () => isShopTeamAuthorized(request)),
  )
}

export async function GET(request) {
  const refused = denied(request)
  if (refused) return refused
  try {
    const orders = await prisma.merchOrder.findMany({
      where: { paymentStatus: 'paid' },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ orders }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('shop team list failed:', error)
    return NextResponse.json({ error: 'Could not load the orders.' }, { status: 500 })
  }
}

export async function PATCH(request) {
  const refused = denied(request)
  if (refused) return refused
  const body = await request.json().catch(() => ({}))
  const id = typeof body.id === 'string' ? body.id : ''
  if (!id) return NextResponse.json({ error: 'Missing order id.' }, { status: 400 })
  try {
    // Only a paid order can be collected; the where clause makes an unpaid
    // id look like a missing one rather than quietly stamping it.
    const result = await prisma.merchOrder.updateMany({
      where: { id, paymentStatus: 'paid' },
      data: { pickedUpAt: body.pickedUp ? new Date() : null },
    })
    if (result.count === 0) return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
    const order = await prisma.merchOrder.findUnique({ where: { id }, include: { items: true } })
    return NextResponse.json({ order })
  } catch (error) {
    console.error('shop team update failed:', error)
    return NextResponse.json({ error: 'Could not update the order.' }, { status: 500 })
  }
}
