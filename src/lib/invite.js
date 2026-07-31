// "Special Invite" code check (server-only).
//
// The code lives in SPECIAL_INVITE_CODE, never in the client bundle — anything
// shipped to the browser can be read from view-source, and this code is worth
// a free ticket.

export const INVITE_TICKET_ID = 'special-invite'

export function isValidInviteCode(input) {
  const expected = process.env.SPECIAL_INVITE_CODE

  // Fail closed: with no code configured, invitations are simply disabled.
  if (!expected) return false

  const given = String(input ?? '').trim().toLowerCase()
  return given.length > 0 && given === expected.trim().toLowerCase()
}
