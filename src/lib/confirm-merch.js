// Marking a merchandise order paid and sending its receipt — one path used by
// both the browser callback (/api/merch/confirm) and the Stripe webhook, for
// the same reason src/lib/confirm-registration.js exists: neither alone is
// reliable, and together they must not send twice.

import { prisma } from '@/lib/prisma'
import { sendMerchConfirmation, notifyMerchOrder } from '@/lib/emails/merch'

export async function confirmPaidMerchOrder(stripeSessionId) {
  const order = await prisma.merchOrder.findUnique({
    where: { stripeSessionId },
    include: { items: true },
  })

  if (!order) {
    return { ok: false, reason: 'not-found' }
  }

  if (order.paymentStatus !== 'paid') {
    await prisma.merchOrder.update({
      where: { id: order.id },
      data: { paymentStatus: 'paid' },
    })
  }

  // Compare-and-swap on the stamp: exactly one caller sends.
  const claim = await prisma.merchOrder.updateMany({
    where: { id: order.id, confirmationSentAt: null },
    data: { confirmationSentAt: new Date() },
  })

  if (claim.count !== 1) {
    return { ok: true, emailed: false, order }
  }

  const paid = { ...order, paymentStatus: 'paid' }
  try {
    await sendMerchConfirmation(paid)
  } catch (error) {
    // Release the claim so the next webhook retry can try again.
    await prisma.merchOrder.update({
      where: { id: order.id },
      data: { confirmationSentAt: null },
    })
    throw error
  }
  await notifyMerchOrder(paid)
  return { ok: true, emailed: true, order: paid }
}
