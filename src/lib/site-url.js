// Where this site actually lives, for links that leave it.
//
// A campaign's unsubscribe link has to point back at this app, and there is no
// canonical domain committed anywhere — the congress site's address is still
// being settled, and `pepmed.org` is a different site with its own API. A
// hardcoded guess therefore sent recipients to someone else's endpoint, which
// answered "Method not allowed".
//
// So it is derived from the request instead: a campaign is always sent from
// this dashboard, so the host the organiser is looking at is by definition the
// right one. NEXT_PUBLIC_SITE_URL overrides it when links must stay stable no
// matter which deployment sent them (a preview URL, say, that will be gone in
// a week).

export function siteUrl(request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) return configured.replace(/\/+$/, '')

  const origin = request.headers.get('origin')
  if (origin) return origin

  const host = request.headers.get('host')
  if (host) {
    const proto = request.headers.get('x-forwarded-proto')
      || (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https')
    return `${proto}://${host}`
  }

  // Nothing to go on. Better to fail the send than to mint links pointing at
  // whatever domain happened to be hardcoded.
  throw new Error('Cannot determine this site\'s address: set NEXT_PUBLIC_SITE_URL.')
}
