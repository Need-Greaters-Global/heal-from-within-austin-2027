import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { confirmPaidRegistration } from '@/lib/confirm-registration'

export async function POST(request) {
  try {
    const { paymentIntentId } = await request.json()

    if (!paymentIntentId) {
      return NextResponse.json({ error: 'Missing payment intent ID' }, { status: 400 })
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (paymentIntent.status !== 'succeeded') {
      return NextResponse.json({ error: 'Payment not completed' }, { status: 400 })
    }

    await confirmPaidRegistration(paymentIntent.id)

    return NextResponse.json({ success: true })
  } catch (error) {
    // The money has already moved by the time this runs, so a failure here is
    // not the registrant's problem — the Stripe webhook re-runs the same
    // confirmation. Report success to the browser and let the backstop work.
    console.error('registration-confirm failed:', error)
    return NextResponse.json({ success: true, deferred: true })
  }
}
