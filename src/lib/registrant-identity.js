// Who counts as the same registrant.
//
// Email alone used to be the answer, which meant a clinic sharing one mailbox
// (info@practice.com) could send exactly one person to the conference — the
// second colleague hit "This email is already registered" with no way around
// it. A badge belongs to a person, so identity is the person's name at their
// address. The same human registering twice is still blocked.

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase()
}

export function normalizeName(name) {
  return String(name ?? '').trim()
}

// Prisma `where` for the @@unique([email, firstName, lastName]) index.
export function identityWhere({ email, firstName, lastName }) {
  return {
    email_firstName_lastName: {
      email: normalizeEmail(email),
      firstName: normalizeName(firstName),
      lastName: normalizeName(lastName),
    },
  }
}
