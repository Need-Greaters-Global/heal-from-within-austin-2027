// Pure code formatting, safe to import from the browser.
//
// Kept apart from src/lib/invite.js because that module talks to the database;
// pulling it into a client component would drag Prisma into the bundle.

// Ambiguous characters are left out: no O/0, I/1, S/5. These get read off
// screens, dictated over the phone, and retyped from printed invitations.
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRTUVWXYZ2346789'

// Canonical form: what gets stored and compared. Dashes and spaces are
// cosmetic, so whatever a guest types collapses to the same thing.
export function normalizeCode(input) {
  return String(input ?? '').trim().toUpperCase().replace(/[\s-]/g, '')
}

// Length of a machine-generated code — the only kind that gets hyphenated.
const GENERATED_LENGTH = 12

// Readable form, for anywhere a human reads or retypes a code: admin listings,
// emailed invitations, printed cards. Only the 12-character generated codes
// are chunked; a vanity discount code like EMPOWERPEPTIDE is a word and reads
// worse cut into fours ("EMPO-WERP-EPTI-DE").
export function formatCode(code) {
  const clean = normalizeCode(code)
  if (clean.length !== GENERATED_LENGTH) return clean
  return clean.match(/.{1,4}/g)?.join('-') || clean
}

// How a comped guest got in, in the form they would recognise: the address they
// opened, or the code they were sent.
//
// A link row has a code too, but it is generated, never shown to anyone, and
// walled off from the typed-code path in src/lib/invite.js — so a link is
// always described by its address. Empty for anyone who paid, and for the
// guests comped with the legacy shared code, which predates the invitation
// table and left no row to point at.
export function invitedVia(inviteCode) {
  if (!inviteCode) return ''
  if (inviteCode.linkPath) return `/invite/${inviteCode.linkPath}`
  return formatCode(inviteCode.code)
}
