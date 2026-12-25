-- One row per switch the organizers can flip from /admin. The first is
-- `registration`: "open" sells tickets, anything else collects the waitlist.
CREATE TABLE "SiteSetting" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSetting_pkey" PRIMARY KEY ("key")
);
