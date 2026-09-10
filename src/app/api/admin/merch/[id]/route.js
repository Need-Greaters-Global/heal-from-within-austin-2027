import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'

// PATCH { pickedUp: true|false } stamps or clears collection at the shop.
export async function PATCH(request, { params }) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  try {
    const body = await request.json().catch(() => ({}))
    const order = await prisma.merchOrder.update({
      where: { id },
      data: { pickedUpAt: body.pickedUp ? new Date() : null },
    })
    return NextResponse.json({ order })
  } catch (error) {
    if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
    }
    console.error('admin merch update failed:', error)
    return NextResponse.json({ error: 'Could not update the order.' }, { status: 500 })
  }
}

// Removes an UNPAID order, releasing its stock hold. A paid order is money
// already taken — refund it in Stripe, then it can be removed.
export async function DELETE(request, { params }) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  try {
    const order = await prisma.merchOrder.findUnique({ where: { id }, select: { paymentStatus: true } })
    if (!order) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
    }
    if (order.paymentStatus === 'paid') {
      return NextResponse.json(
        { error: 'This order is paid. Refund it in Stripe first, then remove it.' },
        { status: 409 },
      )
    }
    await prisma.merchOrder.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('admin merch delete failed:', error)
    return NextResponse.json({ error: 'Could not remove the order.' }, { status: 500 })
  }
}
