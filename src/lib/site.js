// Canonical origin for the congress site, for build-time output that has no
// request to read a host from: the sitemap, robots.txt, and the metadataBase
// that turns relative Open Graph image paths into absolute URLs.
//
// `siteUrl(request)` in ./site-url.js stays the right helper for anything
// generated per-request (campaign unsubscribe links, for one). This constant is
// its build-time counterpart. NEXT_PUBLIC_SITE_URL is set on the Vercel project
// for Production, Preview and Development.
//
// The fallback used to be congress2026.pepmed.org, the first conference's
// domain, which meant a build with the variable missing quietly stamped every
// canonical link, Open Graph image and sitemap entry with somebody else's
// address. Austin has no domain of its own yet, so the fallback is the Vercel
// one it is actually served from; replace both when a Heal From Within domain
// is chosen.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  'https://heal-from-within-austin-2027.vercel.app'
).replace(/\/+$/, '');

// Build an absolute URL for a site-relative path, e.g. absoluteUrl('/register').
export function absoluteUrl(path = '/') {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
