-- Hand-entered campaign recipients. Additive: a new table, nothing else is
-- touched. The address is the primary key, so re-adding somebody is an upsert
-- rather than a duplicate copy of the next campaign.
CREATE TABLE "MailingContact" (
    "email" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "organization" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MailingContact_pkey" PRIMARY KEY ("email")
);
