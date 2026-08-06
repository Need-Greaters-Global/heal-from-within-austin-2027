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

// Readable form, for anywhere a human reads or retypes a code: admin listings,
// emailed invitations, printed cards.
export function formatCode(code) {
  const clean = normalizeCode(code)
  return clean.match(/.{1,4}/g)?.join('-') || clean
}
