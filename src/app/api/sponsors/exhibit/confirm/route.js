import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { confirmExhibitSponsorship } from '@/lib/confirm-exhibit'

// Browser-side nudge after confirmPayment() resolves, mirroring
// /api/registration-confirm — the Stripe webhook is the backstop.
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
    if (paymentIntent.metadata?.exhibitSponsorship !== '1') {
      return NextResponse.json({ error: 'Not an exhibit sponsorship payment' }, { status: 400 })
    }

    await confirmExhibitSponsorship(paymentIntent)

    return NextResponse.json({ success: true })
  } catch (error) {
    // Money has moved; the webhook re-runs the same confirmation.
    console.error('exhibit confirm failed (webhook will cover it):', error)
    return NextResponse.json({ success: true, deferred: true })
  }
}
