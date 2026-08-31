// Invitation codes (server-only).
//
// Three kinds exist. Per-guest comp codes live in the InviteCode table with
// percentOff NULL: each one is countable, revocable, and normally good for
// exactly one free registration. Discount codes live in the same table with
// percentOff set (e.g. 25): they never comp anyone — the paid checkout applies
// the percentage to the tier price instead. The legacy SPECIAL_INVITE_CODE is
// a single shared string with no limit and no expiry — it is still honoured
// because guests were handed it before the table existed, but nothing new
// should use it. Unset the env var to retire it.
//
// Codes are worth a $750–1,000 ticket, so nothing here is ever exposed to the
// client bundle and every check happens server-side.

import { prisma } from '@/lib/prisma'
import { CODE_ALPHABET, normalizeCode, formatCode } from '@/lib/invite-format'

export const INVITE_TICKET_ID = 'special-invite'

export { normalizeCode, formatCode }

// Stored without separators so lookups are canonical — normalizeCode() strips
// them from whatever the guest types, so the two always meet.
export function generateCode(randomBytes) {
  const bytes = randomBytes(12)
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('')
}

// Sponsor logo paths, validated because the value lands directly in an
// `<img src>` on /register and in /admin.
//
// Same-origin paths only. An admin has no reason to point this at another
// host, and allowing one would mean the registration page fetches artwork
// from somewhere we do not control, on the page where people type card
// details. `javascript:` and `data:` are refused for the same reason.
//
// Blank is a legitimate value: it is how a logo is removed.
const LOGO_EXTENSIONS = /\.(svg|png|jpe?g|webp|avif)$/i

export function normalizeLogoPath(input) {
  const raw = String(input ?? '').trim()
  if (raw === '') return { ok: true, value: null }

  if (raw.length > 200) {
    return { ok: false, error: 'Logo path is too long (200 characters max).' }
  }
  // A leading `//` is protocol-relative, i.e. another host wearing a path's
  // clothing. Checked before the scheme test, which would let it through.
  if (!raw.startsWith('/') || raw.startsWith('//')) {
    return { ok: false, error: 'Logo must be a path on this site, starting with "/" (e.g. /images/sponsors/acme.svg).' }
  }
  if (raw.includes('..') || /[\s"'<>\\]/.test(raw)) {
    return { ok: false, error: 'Logo path contains characters that are not allowed.' }
  }
  if (!LOGO_EXTENSIONS.test(raw.split('?')[0])) {
    return { ok: false, error: 'Logo must be an .svg, .png, .jpg, .webp or .avif file.' }
  }
  return { ok: true, value: raw }
}

// The legacy shared code. Fails closed when unset.
export function isLegacySharedCode(input) {
  const expected = process.env.SPECIAL_INVITE_CODE
  if (!expected) return false

  const given = normalizeCode(input)
  return given.length > 0 && given === normalizeCode(expected)
}

export const INVITE_STATE = {
  VALID: 'valid',
  UNKNOWN: 'unknown',
  SPENT: 'spent',
  EXPIRED: 'expired',
  DISABLED: 'disabled',
  // A discount code posted to the complimentary route, or a comp code posted
  // to the paid checkout. Each IS a real code — just the wrong kind for the
  // door it was presented at — so it gets its own message instead of reading
  // as invalid.
  NOT_COMP: 'not-comp',
  NOT_DISCOUNT: 'not-discount',
}

const MESSAGES = {
  [INVITE_STATE.UNKNOWN]: 'That invitation code is not valid.',
  [INVITE_STATE.SPENT]: 'This invitation code has already been used.',
  [INVITE_STATE.EXPIRED]: 'This invitation code has expired.',
  [INVITE_STATE.DISABLED]: 'This invitation code is no longer active.',
  [INVITE_STATE.NOT_COMP]: 'This code gives a discount on a paid registration, not a complimentary ticket.',
  [INVITE_STATE.NOT_DISCOUNT]: 'This code grants a complimentary registration — apply it on the form instead of paying.',
}

export function inviteMessage(state) {
  return MESSAGES[state] || MESSAGES[INVITE_STATE.UNKNOWN]
}

// Read-only check for the form's "Apply" button. Spends nothing — the code is
// only actually consumed by redeemInviteCode() at registration time.
export async function inspectInviteCode(input) {
  const code = normalizeCode(input)
  if (!code) return { state: INVITE_STATE.UNKNOWN }

  if (isLegacySharedCode(code)) {
    return { state: INVITE_STATE.VALID, legacy: true }
  }

  const record = await prisma.inviteCode.findUnique({ where: { code } })

  if (!record) return { state: INVITE_STATE.UNKNOWN }
  // An invitation *link* also has a row here, and therefore a code — but its
  // seats belong to its URL. Every link row is created with a random code
  // nobody is ever shown, and the two doors stay strictly separate: typing
  // one must not spend the other. See src/lib/invite-link.js.
  if (record.linkPath) return { state: INVITE_STATE.UNKNOWN }
  if (record.disabledAt) return { state: INVITE_STATE.DISABLED }
  if (record.expiresAt && record.expiresAt <= new Date()) return { state: INVITE_STATE.EXPIRED }
  if (record.usedCount >= record.maxUses) return { state: INVITE_STATE.SPENT }

  return {
    state: INVITE_STATE.VALID,
    id: record.id,
    label: record.label,
    percentOff: record.percentOff ?? null,
    logo: record.logo ?? null,
  }
}

// Spends one use, atomically.
//
// The increment and the limit check are a single UPDATE, so two people racing
// on the last use of a code cannot both win — one gets the row back, the other
// gets nothing. Read-then-write in JS would hand out two free tickets on a code
// meant for one.
export async function redeemInviteCode(input) {
  const code = normalizeCode(input)
  if (!code) return { ok: false, state: INVITE_STATE.UNKNOWN }

  if (isLegacySharedCode(code)) {
    return { ok: true, legacy: true, inviteCodeId: null }
  }

  const claimed = await prisma.$queryRaw`
    UPDATE "InviteCode"
       SET "usedCount" = "usedCount" + 1
     WHERE "code" = ${code}
       AND "disabledAt" IS NULL
       AND ("expiresAt" IS NULL OR "expiresAt" > NOW())
       AND "usedCount" < "maxUses"
       AND "percentOff" IS NULL
       AND "linkPath" IS NULL
    RETURNING "id", "label"
  `

  if (claimed.length === 1) {
    return { ok: true, inviteCodeId: claimed[0].id, label: claimed[0].label }
  }

  // Nothing claimed — say precisely why, so the guest isn't left guessing.
  // A still-valid code that the UPDATE refused can only be a discount code,
  // which is worth 25% off a ticket, not 100% — never let it comp anyone.
  const { state, percentOff } = await inspectInviteCode(code)
  if (state === INVITE_STATE.VALID) {
    return { ok: false, state: percentOff != null ? INVITE_STATE.NOT_COMP : INVITE_STATE.SPENT }
  }
  return { ok: false, state }
}

// Spends one use of a *discount* code, atomically — the paid-checkout twin of
// redeemInviteCode(), with the same single-UPDATE limit check. Claimed when
// the PaymentIntent is minted, not when the payment settles: counting at
// settlement left the window between N checkouts and their N confirmations
// wide open, so a single-use discount code was effectively unlimited. The
// price of claiming up front is that an abandoned card form holds a use until
// /api/checkout hands it back on the next attempt (releaseInviteCode).
export async function claimDiscountUse(input) {
  const code = normalizeCode(input)
  if (!code) return { ok: false, state: INVITE_STATE.UNKNOWN }

  const claimed = await prisma.$queryRaw`
    UPDATE "InviteCode"
       SET "usedCount" = "usedCount" + 1
     WHERE "code" = ${code}
       AND "disabledAt" IS NULL
       AND ("expiresAt" IS NULL OR "expiresAt" > NOW())
       AND "usedCount" < "maxUses"
       AND "percentOff" IS NOT NULL
       AND "linkPath" IS NULL
    RETURNING "id", "label", "percentOff"
  `

  if (claimed.length === 1) {
    return { ok: true, id: claimed[0].id, label: claimed[0].label, percentOff: claimed[0].percentOff }
  }

  // Nothing claimed — a still-valid code the UPDATE refused can only be a
  // comp code, which belongs to /api/invite-register, never to a card payment.
  const { state, percentOff } = await inspectInviteCode(code)
  if (state === INVITE_STATE.VALID) {
    return { ok: false, state: percentOff == null ? INVITE_STATE.NOT_DISCOUNT : INVITE_STATE.SPENT }
  }
  return { ok: false, state }
}

// Hands a use back when the registration it was claimed for could not be
// written. A database hiccup must never burn someone's invitation.
export async function releaseInviteCode(inviteCodeId) {
  if (!inviteCodeId) return

  await prisma.$executeRaw`
    UPDATE "InviteCode"
       SET "usedCount" = GREATEST("usedCount" - 1, 0)
     WHERE "id" = ${inviteCodeId}
  `
}
