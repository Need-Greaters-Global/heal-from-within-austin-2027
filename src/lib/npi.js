// NPPES NPI Registry lookup (server-only).
//
// Public CMS endpoint — no API key, no cost, no registration required.
// Docs: https://npiregistry.cms.hhs.gov/api-page

const NPPES_URL = 'https://npiregistry.cms.hhs.gov/api/'
const TIMEOUT_MS = 6000

function normalizeName(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/gi, '')
    .toLowerCase()
}

// Married names, hyphenations and middle-name-in-first-name are common enough
// that a strict equality check would reject real clinicians. Last name must
// match; first name only has to be a recognizable prefix in either direction.
export function namesMatch(registered, registry) {
  const a = normalizeName(registered)
  const b = normalizeName(registry)
  if (!a || !b) return false
  return a === b || a.startsWith(b) || b.startsWith(a)
}

export async function lookupNpi(npi) {
  const params = new URLSearchParams({ version: '2.1', number: String(npi) })

  let response
  try {
    response = await fetch(`${NPPES_URL}?${params}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { Accept: 'application/json' },
    })
  } catch {
    // Network failure or timeout — the registry being unreachable must not
    // block a paying registrant, so the caller falls back to manual review.
    return { ok: false, unavailable: true }
  }

  if (!response.ok) return { ok: false, unavailable: true }

  const data = await response.json().catch(() => null)
  if (!data) return { ok: false, unavailable: true }

  if (!data.result_count || !Array.isArray(data.results) || data.results.length === 0) {
    return { ok: true, found: false }
  }

  const record = data.results[0]
  const basic = record.basic || {}
  const taxonomy = (record.taxonomies || []).find((t) => t.primary) || record.taxonomies?.[0]

  return {
    ok: true,
    found: true,
    firstName: basic.first_name || '',
    lastName: basic.last_name || '',
    credential: basic.credential || '',
    taxonomy: taxonomy?.desc || '',
    state: taxonomy?.state || '',
    status: basic.status || '',
  }
}
