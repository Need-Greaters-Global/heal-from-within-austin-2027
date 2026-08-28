-- Optional sponsor/partner logo on an invitation code, so a partner's
-- discount code (e.g. IVIM Health's) can carry their branding wherever the
-- code is shown — /admin's Invites table, an invitation link's landing page,
-- and the "code applied" confirmation on /register. Additive and nullable,
-- so existing rows and the currently deployed code are untouched.
ALTER TABLE "InviteCode" ADD COLUMN "logo" TEXT;
