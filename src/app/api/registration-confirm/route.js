import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { sendRegistrationEmails } from '@/lib/emails/registration'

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

    const registration = await prisma.registration.update({
      where: { stripeSessionId: paymentIntent.id },
      data: { paymentStatus: 'paid' },
    })

    await sendRegistrationEmails(registration)

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to confirm registration' },
      { status: 500 }
    )
  }
}
