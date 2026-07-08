import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { apiLimiter } from '@/lib/rate-limit'
import { resolveAmount, getTicket } from '@/lib/tickets'

export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = apiLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  try {
    const { ticketId } = await request.json().catch(() => ({}))

    // Price is resolved server-side from the catalog — never from the client.
    const amount = resolveAmount(ticketId)
    if (amount == null) {
      return NextResponse.json(
        { error: 'This ticket type is not available for purchase.' },
        { status: 400 }
      )
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
      payment_method_types: ['card'],
      metadata: { ticketType: getTicket(ticketId).id },
    })

    return NextResponse.json({ clientSecret: paymentIntent.client_secret })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to initialize payment' },
      { status: 500 }
    )
  }
}
