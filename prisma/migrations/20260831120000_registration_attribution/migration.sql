-- First-touch marketing attribution on a registration.
--
-- Answers the question a sponsor pays to have answered: which registrations
-- came from us? Until now nothing on the row recorded where the registrant
-- came from, so a Vesalius-sourced sale was byte-for-byte identical to an
-- organic one. Captured from the UTM parameters on the visitor's first tagged
-- landing (src/middleware.js), carried in the `pm_src` cookie, and stamped
-- server-side at checkout — see src/lib/attribution.js.
--
-- All five are additive and nullable: every existing row stays valid, and the
-- currently deployed code, which knows nothing about these columns, keeps
-- working unchanged. Applied with `prisma migrate deploy` ONLY — the schema
-- does not model the whole live database, so `migrate dev` sees drift and
-- offers to RESET it.
--
-- IF NOT EXISTS on each: this may be applied to a database where a previous
-- partial run already added some of them, and a re-run must not fail halfway.
ALTER TABLE "Registration" ADD COLUMN IF NOT EXISTS "utmSource" TEXT;
ALTER TABLE "Registration" ADD COLUMN IF NOT EXISTS "utmMedium" TEXT;
ALTER TABLE "Registration" ADD COLUMN IF NOT EXISTS "utmCampaign" TEXT;
ALTER TABLE "Registration" ADD COLUMN IF NOT EXISTS "utmContent" TEXT;
ALTER TABLE "Registration" ADD COLUMN IF NOT EXISTS "firstTouchAt" TIMESTAMP(3);

-- Every attribution report filters or groups on source. Partial, because the
-- untagged rows are the majority and are never the thing being looked up.
CREATE INDEX IF NOT EXISTS "Registration_utmSource_idx"
  ON "Registration" ("utmSource")
  WHERE "utmSource" IS NOT NULL;
