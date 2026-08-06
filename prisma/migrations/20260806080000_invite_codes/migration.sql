-- Per-guest invitation codes, replacing the single shared SPECIAL_INVITE_CODE
-- that had no use limit, no expiry, and no way to revoke it for one person.
CREATE TABLE "InviteCode" (
  "id"         TEXT NOT NULL,
  "code"       TEXT NOT NULL,
  "label"      TEXT,
  "maxUses"    INTEGER NOT NULL DEFAULT 1,
  "usedCount"  INTEGER NOT NULL DEFAULT 0,
  "expiresAt"  TIMESTAMP(3),
  "disabledAt" TIMESTAMP(3),
  "createdAt"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "InviteCode_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "InviteCode_code_key" ON "InviteCode"("code");

-- Which invitation was spent on a registration. Null for paid registrations
-- and for guests comped with the legacy shared code.
ALTER TABLE "Registration" ADD COLUMN "inviteCodeId" TEXT;

CREATE INDEX "Registration_inviteCodeId_idx" ON "Registration"("inviteCodeId");

ALTER TABLE "Registration"
  ADD CONSTRAINT "Registration_inviteCodeId_fkey"
  FOREIGN KEY ("inviteCodeId") REFERENCES "InviteCode"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
