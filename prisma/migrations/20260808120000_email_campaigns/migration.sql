-- Email campaigns written in /admin, plus the opt-out list every campaign is
-- filtered against.
--
-- Purely additive: two new tables, nothing on the existing ones. Apply with
-- `prisma migrate deploy` (never `migrate dev` against this database — see the
-- note in schema.prisma).

CREATE TABLE IF NOT EXISTS "EmailCampaign" (
  "id"             TEXT NOT NULL,
  "name"           TEXT NOT NULL,
  "subject"        TEXT NOT NULL,
  "preheader"      TEXT,
  "bodyHtml"       TEXT NOT NULL,
  "audience"       TEXT NOT NULL,
  "status"         TEXT NOT NULL DEFAULT 'draft',
  "recipientCount" INTEGER NOT NULL DEFAULT 0,
  "sentCount"      INTEGER NOT NULL DEFAULT 0,
  "failedCount"    INTEGER NOT NULL DEFAULT 0,
  "lastError"      TEXT,
  "testSentAt"     TIMESTAMP(3),
  "sentAt"         TIMESTAMP(3),
  "createdAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "EmailCampaign_pkey" PRIMARY KEY ("id")
);

-- One row per address, whichever list they were on when they opted out.
CREATE TABLE IF NOT EXISTS "EmailOptOut" (
  "email"     TEXT NOT NULL,
  "source"    TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "EmailOptOut_pkey" PRIMARY KEY ("email")
);

-- The coming-soon waitlist already tracks its own unsubscribes; anyone who left
-- that list should not be reachable through the other audiences either. Guarded
-- because waitlist_subscribers belongs to the coming-soon site and is absent
-- from a database that has only ever run these migrations.
DO $$
BEGIN
  IF to_regclass('public.waitlist_subscribers') IS NOT NULL THEN
    INSERT INTO "EmailOptOut" ("email", "source", "createdAt")
    SELECT LOWER("email"), 'waitlist', COALESCE("unsubscribed_at", CURRENT_TIMESTAMP)
    FROM "waitlist_subscribers"
    WHERE "unsubscribed_at" IS NOT NULL
    ON CONFLICT ("email") DO NOTHING;
  END IF;
END $$;
