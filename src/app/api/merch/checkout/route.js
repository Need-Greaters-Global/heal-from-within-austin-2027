import { NextResponse } from 'next/server'
import { SALES_CLOSED, salesClosedResponse } from '@/lib/sales'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { merchLimiter } from '@/lib/rate-limit'
import { normalizeCart, getProduct, formatSize } from '@/lib/merch'
import { createMerchOrder, ORDER_RESULT } from '@/lib/merch-orders'
import { describeLine } from '@/lib/emails/merch'

// One call, at the moment the buyer pays: validates the bag against the
// catalog and the stock, writes the pending order (which holds the stock),
// mints the PaymentIntent, and hands back the client secret. Mirrors
// /api/checkout for registrations.

const MAX = { name: 120, email: 320, phone: 40 }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const clean = (value, max) => String(value ?? '').trim().slice(0, max)

export async function POST(request) {
  // PepMed 2026 is over: nothing is for sale. See src/lib/sales.js.
  if (SALES_CLOSED) return salesClosedResponse()

  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = merchLimiter(ip)
  if (!success) {
    return NextResponse.json(
      { error: 'Too many attempts from this network. Please wait a minute and try again.' },
      { status: 429 },
    )
  }

  try {
    const body = await request.json()

    const firstName = clean(body.firstName, MAX.name)
    const lastName = clean(body.lastName, MAX.name)
    const email = clean(body.email, MAX.email).toLowerCase()
    const phone = clean(body.phone, MAX.phone) || null

    if (!firstName || !lastName || !email) {
      return NextResponse.json({ error: 'Please fill in your name and email.' }, { status: 400 })
    }
    if (!EMAIL.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    // Prices come from the catalog here, never from the client.
    const { lines, error } = normalizeCart(body.items)
    if (error) {
      return NextResponse.json({ error }, { status: 400 })
    }

    const { result, order, shortLine, remaining } = await createMerchOrder({
      lines,
      buyer: { firstName, lastName, email, phone },
    })

    if (result === ORDER_RESULT.SHORT) {
      const product = getProduct(shortLine.productId)
      const left = remaining[shortLine.productId]?.[shortLine.size] ?? 0
      const size = formatSize(shortLine.size)
      const what = `${product?.label || shortLine.productId}${size ? ` in ${size}` : ''}`
      return NextResponse.json(
        {
          error: left
            ? `Only ${left} left of the ${what}. Please adjust your bag.`
            : `The ${what} just sold out. Please remove it from your bag.`,
          code: 'short',
        },
        { status: 409 },
      )
    }

    // The order row is holding the stock. If Stripe refuses to mint the
    // intent, drop the row so the hold does not linger for HOLD_MINUTES.
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: order.amount,
        currency: 'usd',
        payment_method_types: ['card'],
        receipt_email: email,
        metadata: {
          merchOrderId: order.id,
          pickupCode: order.pickupCode,
          firstName,
          lastName,
          email,
          // Visible in the Stripe dashboard, so a charge explains itself.
          items: order.items.map((i) => `${describeLine(i)} x${i.quantity}`).join('; ').slice(0, 500),
        },
      })

      await prisma.merchOrder.update({
        where: { id: order.id },
        data: { stripeSessionId: paymentIntent.id },
      })

      return NextResponse.json({
        orderId: order.id,
        pickupCode: order.pickupCode,
        amount: order.amount,
        clientSecret: paymentIntent.client_secret,
      })
    } catch (stripeError) {
      await prisma.merchOrder.delete({ where: { id: order.id } }).catch(() => {})
      throw stripeError
    }
  } catch (error) {
    console.error('merch checkout failed:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
