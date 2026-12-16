import { SITE_URL } from '@/lib/site';

// Heal From Within has not been announced. Until it is, nothing here should be
// in a search index, for two reasons:
//
//   1. The Austin pages are drafts. The wordmark lockup, the display face and
//      every photograph on them are proposals waiting on approval, and a
//      search result is a publication.
//   2. Most of the routes are still the first conference's. Letting those be
//      indexed at this address would put PepMed 2026's pages under the Heal
//      From Within name, which is exactly the separation the naming decision
//      of 2026-11-30 was made to draw.
//
// Flip this to true on the day the site is announced, and the rules below
// return to the ones the first conference's site ran: everything allowed
// except the dashboard, the API and the two post-payment confirmations.
const ANNOUNCED = false;

export default function robots() {
  if (!ANNOUNCED) {
    // No sitemap is advertised either: pointing a crawler at a list of pages
    // it is told not to fetch is a contradiction, and the list itself names
    // addresses that are not ready to be found.
    return {
      rules: [{ userAgent: '*', disallow: '/' }],
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Mirrors the exclusions in sitemap.js. The two confirmation pages are
        // thin and only reachable after a payment, so they are worth keeping
        // out of the index even though nothing links to them.
        disallow: [
          '/admin',
          '/admin/',
          '/api/',
          '/register/success',
          '/sponsors/thank-you',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
