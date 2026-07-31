-- Discounted-tier eligibility tracking.
-- Purely additive: every column is nullable or defaulted, so existing rows and
-- the live check-in tables are untouched. Apply with `prisma migrate deploy`
-- (never `migrate dev` against this database — see note in schema.prisma).
ALTER TABLE "Registration"
  ADD COLUMN IF NOT EXISTS "verificationStatus" TEXT NOT NULL DEFAULT 'not_required',
  ADD COLUMN IF NOT EXISTS "verificationType"   TEXT,
  ADD COLUMN IF NOT EXISTS "verificationValue"  TEXT,
  ADD COLUMN IF NOT EXISTS "verificationNote"   TEXT,
  ADD COLUMN IF NOT EXISTS "verifiedAt"         TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "reviewedAt"         TIMESTAMP(3);
