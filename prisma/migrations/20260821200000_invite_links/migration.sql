-- Invitation *links*: a countable comp grant spent by visiting a URL, instead
-- of by typing a secret into the registration form. Capitol Hill staff cannot
-- legally pay for a ticket or accept a discount code, so neither the paid
-- checkout nor the discount path can seat them.
--
-- These ride on InviteCode rather than a table of their own: the atomic
-- single-UPDATE claim, the use limit, the expiry, the revoke switch and the
-- redemption history are exactly what a capped invite link needs, and were
-- already proven here. Every column is additive and nullable, so existing rows
-- and the currently deployed code are untouched.
ALTER TABLE "InviteCode" ADD COLUMN "linkPath"        TEXT;
ALTER TABLE "InviteCode" ADD COLUMN "requiredDomains" TEXT;
ALTER TABLE "InviteCode" ADD COLUMN "ticketType"      TEXT;
ALTER TABLE "InviteCode" ADD COLUMN "headline"        TEXT;

-- The path is the address AND the secret, so two links can never share one.
CREATE UNIQUE INDEX "InviteCode_linkPath_key" ON "InviteCode"("linkPath");

-- A link comps a whole ticket; percentOff would make it a discount that
-- nobody typed a code for, applied to a checkout the link never opens. The two
-- are mutually exclusive by construction, so say so here rather than trusting
-- every future writer to remember.
ALTER TABLE "InviteCode"
  ADD CONSTRAINT "InviteCode_link_is_comp"
  CHECK ("linkPath" IS NULL OR "percentOff" IS NULL);
