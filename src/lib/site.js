// Canonical origin for the congress site, for build-time output that has no
// request to read a host from: the sitemap, robots.txt, and the metadataBase
// that turns relative Open Graph image paths into absolute URLs.
//
// `siteUrl(request)` in ./site-url.js stays the right helper for anything
// generated per-request (campaign unsubscribe links, for one). This constant is
// its build-time counterpart. NEXT_PUBLIC_SITE_URL is set on the Vercel project
// for both Production and Preview; the literal below is the same value, kept as
// a fallback so a local build still emits real URLs instead of failing.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://congress2026.pepmed.org'
).replace(/\/+$/, '');

// Build an absolute URL for a site-relative path, e.g. absoluteUrl('/register').
export function absoluteUrl(path = '/') {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
