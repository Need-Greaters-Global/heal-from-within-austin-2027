-- The coming-soon waitlist.
--
-- Every other table here was created by the first conference's app. This one
-- was not: it already existed in the database that app was pointed at, written
-- by the coming-soon site beside it. So the model describes it, four places
-- query it as raw SQL, and no migration has ever created it -- which is fine
-- until a database starts empty, as Austin's does.
--
-- The id has a default in the database rather than coming from Prisma, because
-- the only thing that writes here is the sign-up endpoint's raw INSERT and it
-- names just the four columns a person filled in. Unique on email for the same
-- reason: that insert ends in ON CONFLICT (email) DO NOTHING, so signing up
-- twice is harmless and the second attempt cannot overwrite the first answer.
CREATE TABLE "waitlist_subscribers" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'coming-soon',
    "audience" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "unsubscribed_at" TIMESTAMP(3),

    CONSTRAINT "waitlist_subscribers_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "waitlist_subscribers_email_key" ON "waitlist_subscribers"("email");
