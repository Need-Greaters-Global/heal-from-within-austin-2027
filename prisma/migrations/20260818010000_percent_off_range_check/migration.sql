-- The 1–99 range is an invariant, not a route-handler policy: percentOff = 0
-- would read as "Comp" in the admin while charging full price in checkout,
-- and 100 would be a comp code wearing a discount's clothes. Enforce it where
-- every writer meets it.
ALTER TABLE "InviteCode"
  ADD CONSTRAINT "InviteCode_percentOff_range"
  CHECK ("percentOff" IS NULL OR ("percentOff" >= 1 AND "percentOff" <= 99));
