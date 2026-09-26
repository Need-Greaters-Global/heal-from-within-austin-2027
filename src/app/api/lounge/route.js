import { NextResponse } from 'next/server'
import { SALES_CLOSED, salesClosedResponse } from '@/lib/sales'
import { loungeLimiter } from '@/lib/rate-limit'
import { getLoungeDay, getLoungeService, isLoungeSlot, normalizeAddons, formatSlot } from '@/lib/lounge'
import { createLoungeBooking, BOOKING_RESULT } from '@/lib/lounge-bookings'
import { sendLoungeConfirmation, notifyLoungeBooking } from '@/lib/emails/lounge'
import { prisma } from '@/lib/prisma'
import { validateWaiver, waiverRecord } from '@/lib/lounge-waiver'
import { registrationQuery, eligibilityError } from '@/lib/lounge-eligibility'

// Books one Wellness Lounge appointment. The page is reachable by link, but
// the booking email must belong to a settled conference registration (see
// src/lib/lounge-eligibility.js): the lounge is complimentary and Sara wants
// it limited to attendees.

const MAX = { name: 120, email: 320, phone: 40, organization: 200, notes: 1000 }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const clean = (value, max) => String(value ?? '').trim().slice(0, max)

export async function POST(request) {
  // PepMed 2026 is over: nothing is for sale. See src/lib/sales.js.
  if (SALES_CLOSED) return salesClosedResponse()

  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { success } = loungeLimiter(ip)
  if (!success) {
    return NextResponse.json({ error: 'Too many requests. Please try again in a minute.' }, { status: 429 })
  }

  try {
    const body = await request.json()

    const day = getLoungeDay(body.day)
    const slot = String(body.slot ?? '')
    const service = getLoungeService(body.service)
    if (!day || !isLoungeSlot(slot) || !service) {
      return NextResponse.json({ error: 'Please choose a day, a time and a service.' }, { status: 400 })
    }

    const firstName = clean(body.firstName, MAX.name)
    const lastName = clean(body.lastName, MAX.name)
    const email = clean(body.email, MAX.email).toLowerCase()
    const phone = clean(body.phone, MAX.phone)
    const organization = clean(body.organization, MAX.organization) || null
    const notes = clean(body.notes, MAX.notes) || null

    if (!firstName || !lastName || !email || !phone) {
      return NextResponse.json({ error: 'Name, email and phone are required.' }, { status: 400 })
    }
    if (!EMAIL.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const registration = await prisma.registration.findFirst(registrationQuery(email))
    const notRegistered = eligibilityError(registration)
    if (notRegistered) {
      return NextResponse.json({ error: notRegistered, code: 'unregistered' }, { status: 403 })
    }

    // The waiver is part of the booking, not a follow-up: Sara's Sep 3 scope
    // has it captured at sign-up and stored against the reservation.
    const waiver = validateWaiver({
      accepted: body.waiverAccepted,
      signature: body.waiverSignature,
      firstName,
      lastName,
    })
    if (!waiver.ok) {
      return NextResponse.json({ error: waiver.error }, { status: 400 })
    }

    const { result, booking } = await createLoungeBooking({
      day: day.id,
      slot,
      service: service.id,
      addons: normalizeAddons(body.addons),
      firstName,
      lastName,
      email,
      phone,
      organization,
      notes,
      ...waiverRecord(body.waiverSignature),
    })

    if (result === BOOKING_RESULT.FULL) {
      return NextResponse.json(
        { error: `${formatSlot(slot)} on ${day.short} just filled up. Please pick another time.`, code: 'full' },
        { status: 409 },
      )
    }
    if (result === BOOKING_RESULT.DUPLICATE) {
      return NextResponse.json(
        { error: `You already have an appointment at ${formatSlot(slot)} on ${day.short}.`, code: 'duplicate' },
        { status: 409 },
      )
    }

    // The seat is held either way. A confirmation that fails to send is
    // logged and left unstamped so it shows on the admin list as unsent.
    try {
      await sendLoungeConfirmation(booking)
      await prisma.loungeBooking.update({
        where: { id: booking.id },
        data: { confirmationSentAt: new Date() },
      })
    } catch (error) {
      console.error('lounge confirmation email failed:', error)
    }
    await notifyLoungeBooking(booking)

    return NextResponse.json({ bookingId: booking.id })
  } catch (error) {
    // The unique index is also checked inside the transaction; this is the
    // belt to that suspender.
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'You already have an appointment at that time.', code: 'duplicate' }, { status: 409 })
    }
    console.error('lounge booking failed:', error)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }
}
