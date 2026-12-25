// Whether the site sells tickets or collects the waitlist. The organizers flip
// it in /admin; it is one row in SiteSetting.
//
// Two locks, not one. The row says what the organizers want, the readiness
// check says whether a sale could actually go through, and the site only opens
// when both agree. Anything unreadable counts as closed: showing the waitlist
// for five minutes too long costs nothing, taking money by accident does.
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { TICKETS } from '@/lib/tickets'
import { missingForOpening } from '@/lib/registration-readiness'

const KEY = 'registration'
const OPEN = 'open'
const CLOSED = 'closed'

export function openingBlockers() {
  return missingForOpening({ tickets: TICKETS, env: process.env })
}

export async function isRegistrationOpen() {
  if (openingBlockers().length > 0) return false
  try {
    const row = await prisma.siteSetting.findUnique({ where: { key: KEY } })
    return row?.value === OPEN
  } catch (error) {
    console.error('The registration switch could not be read, so it counts as closed:', error.message)
    return false
  }
}

export async function setRegistrationOpen(open) {
  const value = open ? OPEN : CLOSED
  await prisma.siteSetting.upsert({
    where: { key: KEY },
    create: { key: KEY, value },
    update: { value },
  })
}

export function registrationClosedResponse() {
  return NextResponse.json(
    {
      error: 'Registration is not open. Join the announcement list and we will write when it is.',
      code: 'registration_closed',
    },
    { status: 410 },
  )
}
