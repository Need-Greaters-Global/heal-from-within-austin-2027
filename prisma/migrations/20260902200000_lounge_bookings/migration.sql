-- Wellness Lounge appointment bookings (Agentis Longevity's on-site clinic,
-- Sept 17–18 2026). Additive: a new table, nothing else is touched.
--
-- Applied with `prisma migrate deploy` ONLY — see the warning atop
-- schema.prisma. IF NOT EXISTS so a re-run after a partial apply is a no-op.
CREATE TABLE IF NOT EXISTS "LoungeBooking" (
    "id" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "slot" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "addons" TEXT,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "organization" TEXT,
    "notes" TEXT,
    "confirmationSentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LoungeBooking_pkey" PRIMARY KEY ("id")
);

-- One booking per attendee per slot: the same address cannot hold two
-- services in the same 30-minute interval.
CREATE UNIQUE INDEX IF NOT EXISTS "LoungeBooking_email_day_slot_key"
    ON "LoungeBooking"("email", "day", "slot");

-- The capacity check counts rows per (day, slot) on every booking.
CREATE INDEX IF NOT EXISTS "LoungeBooking_day_slot_idx"
    ON "LoungeBooking"("day", "slot");
