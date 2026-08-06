// Invitation codes (server-only).
//
// Two kinds exist. Per-guest codes live in the InviteCode table: each one is
// countable, revocable, and normally good for exactly one registration. The
// legacy SPECIAL_INVITE_CODE is a single shared string with no limit and no
// expiry — it is still honoured because guests were handed it before the table
// existed, but nothing new should use it. Unset the env var to retire it.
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
}

const MESSAGES = {
  [INVITE_STATE.UNKNOWN]: 'That invitation code is not valid.',
  [INVITE_STATE.SPENT]: 'This invitation code has already been used.',
  [INVITE_STATE.EXPIRED]: 'This invitation code has expired.',
  [INVITE_STATE.DISABLED]: 'This invitation code is no longer active.',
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
  if (record.disabledAt) return { state: INVITE_STATE.DISABLED }
  if (record.expiresAt && record.expiresAt <= new Date()) return { state: INVITE_STATE.EXPIRED }
  if (record.usedCount >= record.maxUses) return { state: INVITE_STATE.SPENT }

  return { state: INVITE_STATE.VALID, id: record.id, label: record.label }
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
    RETURNING "id", "label"
  `

  if (claimed.length === 1) {
    return { ok: true, inviteCodeId: claimed[0].id, label: claimed[0].label }
  }

  // Nothing claimed — say precisely why, so the guest isn't left guessing.
  const { state } = await inspectInviteCode(code)
  return { ok: false, state: state === INVITE_STATE.VALID ? INVITE_STATE.SPENT : state }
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
