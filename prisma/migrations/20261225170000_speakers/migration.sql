-- The speakers of this conference, edited from /admin. Additive: one new table,
-- nothing existing is touched.
CREATE TABLE "Speaker" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "title" TEXT,
    "organization" TEXT,
    "tag" TEXT,
    "bio" TEXT,
    "linkedin" TEXT,
    "instagram" TEXT,
    "x" TEXT,
    "tiktok" TEXT,
    "photo" BYTEA,
    "photoType" TEXT,
    "photoUpdatedAt" TIMESTAMP(3),
    "position" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Speaker_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Speaker_published_position_idx" ON "Speaker"("published", "position");
