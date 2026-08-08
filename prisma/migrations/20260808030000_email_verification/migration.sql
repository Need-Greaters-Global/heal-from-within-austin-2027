-- Cached deliverability verdicts from Reoon, so a campaign list is verified
-- once rather than re-checked (and re-charged) before every send.
--
-- Purely additive: one new table. Apply with `prisma migrate deploy` (never
-- `migrate dev` against this database — see the note in schema.prisma).

CREATE TABLE IF NOT EXISTS "EmailVerification" (
  "email"      TEXT NOT NULL,
  "status"     TEXT NOT NULL,
  "score"      INTEGER,
  "safeToSend" BOOLEAN NOT NULL DEFAULT false,
  "checkedAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "EmailVerification_pkey" PRIMARY KEY ("email")
);

-- Every read is "which of these addresses are not safe", so the status column
-- carries the filter.
CREATE INDEX IF NOT EXISTS "EmailVerification_status_idx" ON "EmailVerification"("status");
