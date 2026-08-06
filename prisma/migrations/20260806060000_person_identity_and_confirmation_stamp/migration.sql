-- A shared clinic mailbox is one address for several attendees, so email alone
-- can no longer be the identity. Uniqueness moves to the person.
DROP INDEX "Registration_email_key";

CREATE UNIQUE INDEX "Registration_email_firstName_lastName_key"
  ON "Registration"("email", "firstName", "lastName");

-- Claimed atomically before the confirmation email is sent, so the client
-- callback and the Stripe webhook can both attempt it without double-sending.
ALTER TABLE "Registration" ADD COLUMN "confirmationSentAt" TIMESTAMP(3);

-- Everyone already registered has been emailed; don't re-send to them.
UPDATE "Registration" SET "confirmationSentAt" = "createdAt"
  WHERE "paymentStatus" IN ('paid', 'comp');
