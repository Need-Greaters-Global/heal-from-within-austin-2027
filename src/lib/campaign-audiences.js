import { prisma } from '@/lib/prisma'
import { SETTLED_STATUSES } from '@/lib/registration-status'
import { normalizeEmail } from '@/lib/unsubscribe'

// Who a campaign can go to.
//
// Every list is built from data the site already holds, deduplicated by address
// (a clinic mailbox can appear as a registrant, a contact, and a sponsor at
// once — they get one copy) and filtered against the opt-out table.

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
    description: 'Coming-soon signups who have not unsubscribed.',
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
  {
    id: 'everyone',
    label: 'Everyone',
    description: 'All of the above, each address once.',
  },
]

export const AUDIENCE_IDS = AUDIENCES.map((a) => a.id)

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

const SOURCES = {
  registrants: () => registrants(true),
  'registrants-incomplete': () => registrants(false),
  waitlist,
  contacts,
  sponsors,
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

export async function getRecipients(audienceId) {
  if (!AUDIENCE_IDS.includes(audienceId)) {
    throw new Error(`Unknown audience: ${audienceId}`)
  }

  const lists = audienceId === 'everyone'
    ? await Promise.all(Object.values(SOURCES).map((load) => load()))
    : [await SOURCES[audienceId]()]

  const suppressed = await optedOut()

  return dedupe(lists.flat()).filter((person) => !suppressed.has(person.email))
}

// Counts shown next to each audience in the dashboard — the real, post-dedupe,
// post-opt-out number, so the send button never promises more than it delivers.
export async function audienceSummary() {
  const counts = await Promise.all(
    AUDIENCES.map(async (audience) => ({
      ...audience,
      count: (await getRecipients(audience.id)).length,
    }))
  )

  return counts
}
