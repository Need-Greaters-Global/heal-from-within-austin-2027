import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { confirmPaidMerchOrder } from '@/lib/confirm-merch'

// The browser's nudge after confirmPayment() resolves. The webhook re-runs
// the same confirmation, so a failure here is reported as success and left to
// the backstop — the money has already moved.
export async function POST(request) {
  try {
    const { paymentIntentId } = await request.json()
    if (!paymentIntentId) {
      return NextResponse.json({ error: 'Missing payment intent ID' }, { status: 400 })
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)
    if (paymentIntent.status !== 'succeeded' || !paymentIntent.metadata?.merchOrderId) {
      return NextResponse.json({ error: 'Payment not completed' }, { status: 400 })
    }

    await confirmPaidMerchOrder(paymentIntent.id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('merch confirm failed:', error)
    return NextResponse.json({ success: true, deferred: true })
  }
}
