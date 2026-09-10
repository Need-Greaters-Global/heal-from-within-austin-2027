// Wellness Lounge bookings — the database side of src/lib/lounge.js.
//
// Two operations: how many seats each slot still has, and taking one. The
// take is the part that has to be right: three people can be looking at the
// same "1 left" slot, and only one of them may get it. A read-then-insert in
// JavaScript hands out a fourth seat under load, so the count and the insert
// run inside one transaction that first takes a Postgres advisory lock keyed
// on the slot. Bookings for different slots don't wait on each other; two
// bookings for the same slot are serialized, and the second one sees the
// first one's row when it counts.

import { prisma, TRANSACTION_OPTIONS } from '@/lib/prisma'
import { LOUNGE_DAYS, LOUNGE_SLOTS, SLOT_CAPACITY } from '@/lib/lounge'

export const BOOKING_RESULT = {
  OK: 'ok',
  FULL: 'full',
  DUPLICATE: 'duplicate',
}

// { day1: { '08:30': 2, '09:00': 0, … }, day2: { … } } — booked counts for
// every slot on both days, zero-filled so the client never has to guess.
export async function loungeAvailability() {
  const rows = await prisma.loungeBooking.groupBy({
    by: ['day', 'slot'],
    _count: { _all: true },
  })

  const booked = {}
  for (const d of LOUNGE_DAYS) {
    booked[d.id] = Object.fromEntries(LOUNGE_SLOTS.map((s) => [s, 0]))
  }
  for (const r of rows) {
    if (booked[r.day] && r.slot in booked[r.day]) booked[r.day][r.slot] = r._count._all
  }

  return { capacity: SLOT_CAPACITY, booked }
}

// Inserts the booking if the slot still has a seat and this address does not
// already hold that slot. `data` is already validated and normalized by the
// route. Returns { result, booking }.
export async function createLoungeBooking(data) {
  const lockKey = `lounge:${data.day}:${data.slot}`

  return prisma.$transaction(async (tx) => {
    // hashtext() folds the key to the bigint the lock API wants. Released
    // automatically when the transaction ends, success or failure.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`

    const taken = await tx.loungeBooking.count({
      where: { day: data.day, slot: data.slot },
    })
    if (taken >= SLOT_CAPACITY) {
      return { result: BOOKING_RESULT.FULL, booking: null }
    }

    const existing = await tx.loungeBooking.findUnique({
      where: { email_day_slot: { email: data.email, day: data.day, slot: data.slot } },
      select: { id: true },
    })
    if (existing) {
      return { result: BOOKING_RESULT.DUPLICATE, booking: null }
    }

    const booking = await tx.loungeBooking.create({ data })
    return { result: BOOKING_RESULT.OK, booking }
  }, TRANSACTION_OPTIONS)
}
