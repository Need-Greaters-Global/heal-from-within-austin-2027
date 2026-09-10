// Merchandise orders — the database side of src/lib/merch.js.
//
// Stock is the catalog count minus what is spoken for: paid orders, plus
// pending orders younger than HOLD_MINUTES (someone at the card form). Taking
// stock runs inside one transaction under a single advisory lock, the same
// device src/lib/lounge-bookings.js uses per slot: two buyers racing for the
// last hat are serialized, and the second one counts the first one's order.

import crypto from 'crypto'
import { prisma, TRANSACTION_OPTIONS } from '@/lib/prisma'
import {
  HOLD_MINUTES, PICKUP_CODE_LENGTH, cartTotal, firstShortLine, pickupCodeFrom, remainingStock,
} from '@/lib/merch'

export const ORDER_RESULT = {
  OK: 'ok',
  SHORT: 'short',
}

const holdCutoff = () => new Date(Date.now() - HOLD_MINUTES * 60 * 1000)

// Orders that currently count against inventory.
const reservingOrders = () => ({
  OR: [
    { paymentStatus: 'paid' },
    { paymentStatus: 'pending', createdAt: { gte: holdCutoff() } },
  ],
})

// { 'productId:size': quantity } across every reserving order.
async function reservedQuantities(db) {
  const rows = await db.merchOrderItem.groupBy({
    by: ['productId', 'size'],
    where: { order: reservingOrders() },
    _sum: { quantity: true },
  })
  return Object.fromEntries(rows.map((r) => [`${r.productId}:${r.size}`, r._sum.quantity || 0]))
}

// Stock left per product and size, for the storefront and the admin tab.
export async function merchAvailability() {
  return { remaining: remainingStock(await reservedQuantities(prisma)) }
}

const freshPickupCode = () => pickupCodeFrom(crypto.randomBytes(PICKUP_CODE_LENGTH))

// Writes a pending order if the stock covers every line. `lines` come from
// normalizeCart(); `buyer` is already validated by the route. Returns
// { result, order, shortLine }. A pickup-code collision (32^6 codes, a few
// hundred orders) is retried rather than reasoned about.
export async function createMerchOrder({ lines, buyer }) {
  const amount = cartTotal(lines)

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('merch:stock'))`

    const remaining = remainingStock(await reservedQuantities(tx))
    const shortLine = firstShortLine(lines, remaining)
    if (shortLine) {
      return { result: ORDER_RESULT.SHORT, order: null, shortLine, remaining }
    }

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const order = await tx.merchOrder.create({
          data: {
            pickupCode: freshPickupCode(),
            ...buyer,
            amount,
            paymentStatus: 'pending',
            items: { create: lines },
          },
          include: { items: true },
        })
        return { result: ORDER_RESULT.OK, order, shortLine: null, remaining }
      } catch (error) {
        if (error.code !== 'P2002' || attempt === 4) throw error
      }
    }
    throw new Error('unreachable')
  }, TRANSACTION_OPTIONS)
}

// Every order for the admin tab, newest first, with its lines.
export function listMerchOrders() {
  return prisma.merchOrder.findMany({
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  })
}
