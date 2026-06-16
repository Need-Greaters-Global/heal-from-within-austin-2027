import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { apiLimiter } from '@/lib/rate-limit'

export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = apiLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: 100, // TEMP: $1 live test — REVERT to 49900 after verifying
      currency: 'usd',
      payment_method_types: ['card'],
    })

    return NextResponse.json({ clientSecret: paymentIntent.client_secret })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to initialize payment' },
      { status: 500 }
    )
  }
}
