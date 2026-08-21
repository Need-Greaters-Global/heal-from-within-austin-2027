// Reading a list of people out of whatever the organiser has to hand.
//
// The names for a campaign almost never arrive as a tidy CSV. They come pasted
// out of a mail client's To: line, out of a spreadsheet column, out of the body
// of an email somebody forwarded. This module accepts all of those shapes and
// is deliberately client-safe, so the dashboard can show what it understood
// before anything is saved rather than after.

const EMAIL = /[^\s<>,;"']+@[^\s<>,;"']+\.[^\s<>,;"']+/

// Trailing punctuation survives a paste far more often than it belongs to the
// address: "jane@x.com," out of a To: line, "jane@x.com." at the end of a
// sentence.
function cleanEmail(value) {
  return String(value || '').trim().toLowerCase().replace(/[.,;:]+$/, '')
}

export function isEmail(value) {
  const email = cleanEmail(value)
  return EMAIL.test(email) && email.length <= 254 && !email.includes(' ')
}

function splitName(name) {
  // "Doe, Jane" — the one comma form worth understanding, because it is how
  // every alphabetised list is written.
  const surnameFirst = String(name || '').match(/^\s*([^,]+),\s*([^,]+)\s*$/)
  const parts = (surnameFirst ? `${surnameFirst[2]} ${surnameFirst[1]}` : String(name || ''))
    .replace(/^["']|["']$/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  return { firstName: parts[0] || '', lastName: parts.slice(1).join(' ') }
}

// One person out of one fragment: an address, optionally with a name and an
// organisation around it in any of the usual arrangements.
function parseEntry(raw) {
  const line = String(raw || '').trim()
  if (!line || line.startsWith('#')) return null

  const found = line.match(EMAIL)
  if (!found) return { error: line }

  const email = cleanEmail(found[0])
  if (!isEmail(email)) return { error: line }

  // Whatever is left once the address and its angle brackets are gone is the
  // name, and — if the line is delimited — an organisation after it.
  const rest = line
    .replace(found[0], '')
    .replace(/[<>()]/g, '')
    .trim()
    .replace(/^[,;\t|]+|[,;\t|]+$/g, '')

  // A quoted display name is taken whole. It is the one place a comma inside a
  // name survives a mail client — `"Doe, Jane" <jane@x.com>` — and splitting it
  // into columns would turn the given name into an organisation.
  const quoted = rest.match(/^"([^"]*)"\s*[,;\t|]?\s*(.*)$/)
  const columns = (quoted ? [quoted[1], quoted[2]] : rest.split(/\s*[,;\t|]\s*/))
    .map((part) => part.trim())
    .filter(Boolean)

  const name = columns[0] || ''
  const organization = columns.slice(1).join(' ').trim()

  return { email, ...splitName(name), organization }
}

// Splits on the delimiters between people while ignoring the ones inside a
// quoted name or a <bracketed address>, so a pasted To: line comes apart in the
// places a mail client meant it to.
function splitLine(line) {
  const segments = []
  let current = ''
  let quote = false
  let angle = false

  for (const char of String(line)) {
    if (char === '"') quote = !quote
    if (char === '<') angle = true
    if (char === '>') angle = false

    if ((char === ',' || char === ';') && !quote && !angle) {
      segments.push(current)
      current = ''
    } else {
      current += char
    }
  }

  segments.push(current)
  return segments
}

// A paste is split by line first, then between people, so a spreadsheet column
// and a To: line full of "Jane Doe <jane@x.com>, John Roe <john@y.com>" both
// come out as one person per entry. A line is only taken apart when it holds
// more than one address, which leaves a single CSV row — name, organisation,
// address — in one piece for parseEntry to read as columns.
function entries(text) {
  return String(text || '')
    .split(/\r?\n/)
    .flatMap((line) => {
      const addresses = line.match(new RegExp(EMAIL.source, 'g')) || []
      if (addresses.length < 2) return [line]

      // A fragment with no address in it belongs to the person named after it:
      // an unquoted "Doe, Jane <jane@x.com>" comes apart at that comma, and the
      // surname would otherwise be dropped on the floor.
      const people = []
      let pending = ''
      for (const segment of splitLine(line)) {
        if (EMAIL.test(segment)) {
          people.push(`${pending} ${segment}`.trim())
          pending = ''
        } else {
          pending = `${pending} ${segment}`.trim()
        }
      }

      return people
    })
}

/**
 * Turns pasted text into people. Returns the ones understood, in first-seen
 * order and deduplicated by address, alongside the lines that could not be
 * read — those are shown back rather than dropped in silence, because a name
 * that quietly failed to import is a person who quietly never gets the email.
 */
export function parseContacts(text) {
  const people = new Map()
  const unreadable = []

  for (const entry of entries(text)) {
    const parsed = parseEntry(entry)
    if (!parsed) continue
    if (parsed.error) {
      unreadable.push(parsed.error)
      continue
    }
    // First mention wins, and only fills gaps afterwards: the same address
    // pasted twice, once bare and once with a name, keeps the name.
    const existing = people.get(parsed.email)
    if (existing) {
      people.set(parsed.email, {
        ...parsed,
        firstName: existing.firstName || parsed.firstName,
        lastName: existing.lastName || parsed.lastName,
        organization: existing.organization || parsed.organization,
      })
    } else {
      people.set(parsed.email, parsed)
    }
  }

  return { people: [...people.values()], unreadable }
}

export function contactName(contact) {
  const name = [contact?.firstName, contact?.lastName].filter(Boolean).join(' ').trim()
  return name || '—'
}
