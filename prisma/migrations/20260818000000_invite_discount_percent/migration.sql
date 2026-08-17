-- Discount codes ride on the InviteCode table: percentOff NULL keeps a code a
-- full comp (existing behaviour); a number makes it a percent discount applied
-- in the paid checkout. Additive and nullable, so existing rows and the
-- currently deployed code are untouched.
ALTER TABLE "InviteCode" ADD COLUMN "percentOff" INTEGER;
