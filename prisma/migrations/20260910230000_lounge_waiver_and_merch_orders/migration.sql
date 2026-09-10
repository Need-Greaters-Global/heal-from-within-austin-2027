-- Wellness Lounge waiver capture, and the pop-up shop's merchandise orders.
-- Additive: three nullable columns on LoungeBooking and two new tables.
--
-- Applied with `prisma migrate deploy` ONLY — see the warning atop
-- schema.prisma. IF NOT EXISTS so a re-run after a partial apply is a no-op.

ALTER TABLE "LoungeBooking" ADD COLUMN IF NOT EXISTS "waiverAcceptedAt" TIMESTAMP(3);
ALTER TABLE "LoungeBooking" ADD COLUMN IF NOT EXISTS "waiverVersion" TEXT;
ALTER TABLE "LoungeBooking" ADD COLUMN IF NOT EXISTS "waiverSignature" TEXT;

CREATE TABLE IF NOT EXISTS "MerchOrder" (
    "id" TEXT NOT NULL,
    "pickupCode" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "amount" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'usd',
    "stripeSessionId" TEXT,
    "paymentStatus" TEXT NOT NULL DEFAULT 'pending',
    "confirmationSentAt" TIMESTAMP(3),
    "pickedUpAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MerchOrder_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "MerchOrder_pickupCode_key" ON "MerchOrder"("pickupCode");
CREATE UNIQUE INDEX IF NOT EXISTS "MerchOrder_stripeSessionId_key" ON "MerchOrder"("stripeSessionId");
CREATE INDEX IF NOT EXISTS "MerchOrder_email_idx" ON "MerchOrder"("email");
CREATE INDEX IF NOT EXISTS "MerchOrder_paymentStatus_createdAt_idx" ON "MerchOrder"("paymentStatus", "createdAt");

CREATE TABLE IF NOT EXISTS "MerchOrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "size" TEXT,
    "quantity" INTEGER NOT NULL,
    "unitAmount" INTEGER NOT NULL,

    CONSTRAINT "MerchOrderItem_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "MerchOrderItem_orderId_idx" ON "MerchOrderItem"("orderId");
CREATE INDEX IF NOT EXISTS "MerchOrderItem_productId_size_idx" ON "MerchOrderItem"("productId", "size");

DO $$ BEGIN
  ALTER TABLE "MerchOrderItem"
    ADD CONSTRAINT "MerchOrderItem_orderId_fkey"
    FOREIGN KEY ("orderId") REFERENCES "MerchOrder"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
