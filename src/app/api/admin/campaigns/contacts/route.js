import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { parseContacts, isEmail } from '@/lib/mailing-contacts'
import { normalizeEmail } from '@/lib/unsubscribe'
import { blockedEmails } from '@/lib/email-verification'

// The hand-entered mailing list — the "Added by hand" audience.
//
// GET    — everyone on it, each marked with why they would be skipped
// POST   — add people, one at a time or by pasting a list
// PATCH  — correct a name
// DELETE — take somebody off
//
// Being on this list is not the same as being mailed: getRecipients() still
// filters it against the opt-out table and the deliverability verdicts, exactly
// as it does every other audience. The flags below are so the dashboard can say
// so up front rather than leaving somebody wondering why their guest never got
// the email.

const FIELD_LIMIT = 200

const clean = (value) => {
  const text = String(value ?? '').trim()
  return text ? text.slice(0, FIELD_LIMIT) : null
}

async function listContacts() {
  const contacts = await prisma.mailingContact.findMany({ orderBy: { createdAt: 'desc' } })

  const [optOuts, blocked] = await Promise.all([
    prisma.emailOptOut.findMany({ select: { email: true } }),
    blockedEmails(),
  ])
  const suppressed = new Set(optOuts.map((row) => normalizeEmail(row.email)))

  return contacts.map((contact) => ({
    ...contact,
    optedOut: suppressed.has(contact.email),
    undeliverable: blocked.has(contact.email),
  }))
}

export async function GET(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json({ contacts: await listContacts() })
}

export async function POST(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))

  // Two doors, one parser. A single person typed into the fields and a
  // hundred pasted into the box go through the same reader, so a name entered
  // by hand is split the same way a pasted one is.
  const named = [body.firstName, body.lastName].map((part) => String(part ?? '').trim()).filter(Boolean).join(' ')
  const source = body.text
    ? String(body.text)
    : [named, body.organization, body.email]
        .map((part) => String(part ?? '').trim())
        .filter(Boolean)
        .join(', ')

  const { people, unreadable } = parseContacts(source)
  const note = clean(body.note)

  if (people.length === 0) {
    return NextResponse.json(
      { error: unreadable.length ? 'No email address could be read out of that.' : 'Add at least one email address.' },
      { status: 400 }
    )
  }
  if (people.length > 1000) {
    return NextResponse.json({ error: 'That is over 1,000 addresses at once — split the list.' }, { status: 400 })
  }

  const existing = await prisma.mailingContact.findMany({
    where: { email: { in: people.map((person) => person.email) } },
    select: { email: true },
  })
  const known = new Set(existing.map((row) => row.email))

  // Re-adding somebody corrects their details rather than failing or making a
  // second copy — a list pasted twice, the second time with names, is the
  // normal way this gets used. Empty fields never overwrite what is there.
  for (const person of people) {
    const details = {
      firstName: clean(person.firstName),
      lastName: clean(person.lastName),
      organization: clean(person.organization),
      ...(note ? { note } : {}),
    }
    const update = Object.fromEntries(Object.entries(details).filter(([, value]) => value !== null))

    await prisma.mailingContact.upsert({
      where: { email: person.email },
      create: { email: person.email, ...details, note },
      update,
    })
  }

  const contacts = await listContacts()
  const touched = new Set(people.map((person) => person.email))

  return NextResponse.json({
    contacts,
    added: people.filter((person) => !known.has(person.email)).length,
    updated: people.filter((person) => known.has(person.email)).length,
    unreadable,
    // Added, but they will not be mailed. Said out loud here because the count
    // beside the audience will not explain the difference on its own.
    skipped: contacts.filter((c) => touched.has(c.email) && (c.optedOut || c.undeliverable)).length,
  })
}

export async function PATCH(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const email = normalizeEmail(body.email)
  if (!isEmail(email)) return NextResponse.json({ error: 'Missing email' }, { status: 400 })

  const existing = await prisma.mailingContact.findUnique({ where: { email } })
  if (!existing) return NextResponse.json({ error: 'Not on the list' }, { status: 404 })

  // The address is the key and is not editable: changing it would be a
  // different person. Remove and add instead.
  await prisma.mailingContact.update({
    where: { email },
    data: {
      firstName: clean(body.firstName),
      lastName: clean(body.lastName),
      organization: clean(body.organization),
      note: clean(body.note),
    },
  })

  return NextResponse.json({ contacts: await listContacts() })
}

export async function DELETE(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const email = normalizeEmail(new URL(request.url).searchParams.get('email'))
  if (!email) return NextResponse.json({ error: 'Missing email' }, { status: 400 })

  const removed = await prisma.mailingContact.deleteMany({ where: { email } })
  if (removed.count === 0) return NextResponse.json({ error: 'Not on the list' }, { status: 404 })

  return NextResponse.json({ contacts: await listContacts(), removed: email })
}
