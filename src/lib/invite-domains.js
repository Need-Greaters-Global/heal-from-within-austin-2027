// Which email addresses an invitation link will accept.
//
// Stored on InviteCode.requiredDomains as a comma-separated string of
// suffixes (".gov", ".gov,.mil") rather than a lookup table, because the rule
// is the client's to set and changes without a deploy: the answer to "federal
// only, or state legislatures too?" is a text field in /admin, not a release.
//
// Pure string work, safe to import from the browser — the landing page uses it
// for live feedback while typing, and the server re-checks on submit.

// Canonical form: lowercase, leading dot, no blanks. "GOV, .mil " → [".gov", ".mil"]
export function parseDomains(value) {
  return String(value ?? '')
    .split(',')
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
    .map((part) => (part.startsWith('.') ? part : `.${part}`))
}

export function serializeDomains(domains) {
  return domains.length ? domains.join(',') : null
}

// ".gov or .mil" — for labels and error copy.
export function describeDomains(domains) {
  if (!domains.length) return ''
  if (domains.length === 1) return domains[0]
  return `${domains.slice(0, -1).join(', ')} or ${domains[domains.length - 1]}`
}

// A suffix has to be able to match the tail of a hostname and nothing else.
// Anything with an @, a space, or a slash in it is a mistyped address or a URL,
// and would silently accept nobody at all.
const SUFFIX = /^\.[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/

export function validateDomains(value) {
  const domains = parseDomains(value)
  const bad = domains.filter((d) => !SUFFIX.test(d))

  if (bad.length) {
    return { ok: false, error: `Not a valid email domain: ${bad.join(', ')}. Use suffixes like .gov or .mil.` }
  }

  // Dedupe, so ".gov, gov" doesn't read as two separate rules in the admin.
  return { ok: true, domains: [...new Set(domains)] }
}
