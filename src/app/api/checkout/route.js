import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { apiLimiter } from '@/lib/rate-limit'

export async function POST(request) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = apiLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })
  }

  try {
    const { firstName, lastName, email, organization, role, paymentIntentId } = await request.json()

    if (!firstName || !lastName || !email || !role || !paymentIntentId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const registration = await prisma.registration.create({
      data: {
        firstName,
        lastName,
        email,
        organization: organization || null,
        role,
        stripeSessionId: paymentIntentId,
      },
    })

    await stripe.paymentIntents.update(paymentIntentId, {
      metadata: {
        registrationId: registration.id,
        firstName,
        lastName,
        email,
        role,
      },
      receipt_email: email,
    })

    return NextResponse.json({ registrationId: registration.id })
  } catch (error) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'This email is already registered' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
