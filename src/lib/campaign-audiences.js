import { prisma } from '@/lib/prisma'
import { SETTLED_STATUSES } from '@/lib/registration-status'
import { normalizeEmail } from '@/lib/unsubscribe'
import { pepmedQuery, isPepmedConfigured } from '@/lib/pepmed-db'
import { blockedEmails } from '@/lib/email-verification'

// Who a campaign can go to.
//
// Any combination of the lists below: an audience is stored as a comma-joined
// set of ids, so "the people at the dinner and everyone on the waitlist" is one
// send rather than two. Every list is built from data the organisation already
// holds, deduplicated by address (a clinic mailbox can appear as a registrant,
// a dinner guest and a sponsor at once — they get one copy) and filtered
// against the opt-out table.

export const AUDIENCES = [
  {
    id: 'registrants',
    label: 'Confirmed registrants',
    description: 'Everyone with a paid or complimentary registration.',
  },
  {
    id: 'registrants-incomplete',
    label: 'Started, never paid',
    description: 'Registrations left at "pending" — an abandoned checkout.',
  },
  {
    id: 'waitlist',
    label: 'Waitlist',
    description: 'Coming-soon and "Get notified" signups who have not unsubscribed.',
  },
  {
    id: 'contacts',
    label: 'Contact form',
    description: 'People who wrote in through the contact form.',
  },
  {
    id: 'sponsors',
    label: 'Sponsor inquiries',
    description: 'Sponsorship contacts, at any pipeline stage.',
  },
  // The last two are pepmed.org's lists, read across from that site's database.
  // They are the same rows the Dinner and Hearing tabs show.
  {
    id: 'dinner',
    label: 'Dinner RSVPs',
    description: 'Guests of the PCAC and VIP dinners, cancellations excluded.',
    external: true,
  },
  {
    id: 'hearing',
    label: 'PCAC hearing signups',
    description: 'People who asked to be kept posted on the FDA hearing.',
    external: true,
  },
  // Names typed in by hand in the dashboard. Deliberately last: dedupe keeps
  // the first record it sees for an address, and a registration knows more
  // about somebody than a pasted line does. Anyone already on a list above
  // therefore keeps their real name; anyone who is on no list at all — the
  // press contact, the society president — gets in through this one.
  {
    id: 'manual',
    label: 'Added by hand',
    description: 'People you entered yourself, on no other list.',
  },
]

export const AUDIENCE_IDS = AUDIENCES.map((a) => a.id)

/**
 * Turns a stored audience value into the list of ids it means. Accepts a single
 * id, a comma-joined set, or the legacy `everyone`. Unknown ids are dropped and
 * the result follows the order above, so `dedupe` below keeps the richest
 * record of anyone who appears on two lists.
 */
export function parseAudience(value) {
  const wanted = new Set(String(value || '').split(',').map((id) => id.trim()).filter(Boolean))
  if (wanted.has('everyone')) return [...AUDIENCE_IDS]
  return AUDIENCE_IDS.filter((id) => wanted.has(id))
}

export function isValidAudience(value) {
  return parseAudience(value).length > 0
}

function splitName(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean)
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' '),
  }
}

async function registrants(settled) {
  const rows = await prisma.registration.findMany({
    where: settled
      ? { paymentStatus: { in: SETTLED_STATUSES } }
      : { paymentStatus: { notIn: SETTLED_STATUSES } },
    select: { email: true, firstName: true, lastName: true, organization: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  })

  return rows.map((r) => ({
    email: r.email,
    firstName: r.firstName,
    lastName: r.lastName,
    organization: r.organization || '',
  }))
}

async function waitlist() {
  // Written by the coming-soon site and not a Prisma model — same raw query the
  // dashboard uses. Tolerate the table being absent in a fresh database.
  try {
    const rows = await prisma.$queryRaw`
      SELECT name, email
      FROM waitlist_subscribers
      WHERE unsubscribed_at IS NULL
      ORDER BY created_at DESC`

    return rows.map((row) => ({ email: row.email, ...splitName(row.name), organization: '' }))
  } catch {
    return []
  }
}

async function contacts() {
  const rows = await prisma.contactMessage.findMany({
    select: { email: true, name: true, organization: true },
    orderBy: { createdAt: 'desc' },
  })

  return rows.map((row) => ({
    email: row.email,
    ...splitName(row.name),
    organization: row.organization || '',
  }))
}

async function sponsors() {
  const rows = await prisma.sponsorInquiry.findMany({
    select: { email: true, contactName: true, companyName: true },
    orderBy: { createdAt: 'desc' },
  })

  return rows.map((row) => ({
    email: row.email,
    ...splitName(row.contactName),
    organization: row.companyName || '',
  }))
}

// Both of these live in pepmed.org's database, a separate instance. Errors are
// deliberately not swallowed the way the waitlist's are: a list that silently
// comes back empty would quietly mail a fraction of the intended audience.
async function dinner() {
  const rows = await pepmedQuery(`
    SELECT email, "firstName", "lastName", organization
    FROM "EventRsvp"
    WHERE status <> 'cancelled'
    ORDER BY "createdAt" DESC`)

  return rows.map((row) => ({
    email: row.email,
    firstName: row.firstName,
    lastName: row.lastName,
    organization: row.organization || '',
  }))
}

async function hearing() {
  // `removed` is that list's own opt-out and is honoured here as well.
  const rows = await pepmedQuery(`
    SELECT name, email
    FROM "HearingSignup"
    WHERE status <> 'removed'
    ORDER BY "createdAt" DESC`)

  return rows.map((row) => ({ email: row.email, ...splitName(row.name), organization: '' }))
}

async function manual() {
  const rows = await prisma.mailingContact.findMany({
    select: { email: true, firstName: true, lastName: true, organization: true },
    orderBy: { createdAt: 'desc' },
  })

  return rows.map((row) => ({
    email: row.email,
    firstName: row.firstName || '',
    lastName: row.lastName || '',
    organization: row.organization || '',
  }))
}

const SOURCES = {
  registrants: () => registrants(true),
  'registrants-incomplete': () => registrants(false),
  waitlist,
  contacts,
  sponsors,
  dinner,
  hearing,
  manual,
}

function dedupe(people) {
  const byEmail = new Map()

  for (const person of people) {
    const email = normalizeEmail(person.email)
    if (!email || !email.includes('@')) continue

    // First occurrence wins: the sources are ordered newest-first, and the
    // union below runs registrants first, so the richest record is kept.
    if (!byEmail.has(email)) byEmail.set(email, { ...person, email })
  }

  return [...byEmail.values()]
}

// Deliberately not swallowed: if the opt-out table can't be read we must not
// fall back to mailing everyone, so the campaign fails instead.
async function optedOut() {
  const rows = await prisma.emailOptOut.findMany({ select: { email: true } })
  return new Set(rows.map((row) => normalizeEmail(row.email)))
}

// `includeUndeliverable` is for reporting and re-checking only, never for
// sending. Two things need the unfiltered list: the dashboard, to say how many
// addresses are being skipped (they are invisible once filtered), and the
// verifier, so an address that failed three months ago is re-checked instead of
// staying blocked forever because it was filtered out of its own list.
export async function getRecipients(audience, { includeUndeliverable = false } = {}) {
  const ids = parseAudience(audience)
  if (ids.length === 0) {
    throw new Error(`Unknown audience: ${audience}`)
  }

  const lists = await Promise.all(ids.map((id) => SOURCES[id]()))
  // Both filters are choke points on the way out, so nothing — a preview, a
  // count, a send — can route around them. Neither is swallowed on failure:
  // falling back to "mail everyone" is the one outcome worse than an error.
  const [suppressed, undeliverable] = await Promise.all([
    optedOut(),
    includeUndeliverable ? new Set() : blockedEmails(),
  ])

  return dedupe(lists.flat())
    .filter((person) => !suppressed.has(person.email))
    .filter((person) => !undeliverable.has(person.email))
}

// Counts shown beside each list in the dashboard — the real, post-dedupe,
// post-opt-out number, so the send button never promises more than it delivers.
// A list that cannot be read says so rather than showing a confident zero: an
// unset PEPMED_ORG_DATABASE_URL and a genuinely empty list look identical
// otherwise, and the difference decides whether a send is safe.
export async function audienceSummary() {
  return Promise.all(
    AUDIENCES.map(async (audience) => {
      if (audience.external && !isPepmedConfigured()) {
        return { ...audience, count: 0, unavailable: 'pepmed.org database is not configured.' }
      }

      try {
        return { ...audience, count: (await getRecipients(audience.id)).length }
      } catch (error) {
        console.error(`Audience "${audience.id}" could not be counted:`, error)
        return { ...audience, count: 0, unavailable: 'This list could not be read.' }
      }
    })
  )
}
