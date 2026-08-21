import { SITE_URL } from '@/lib/site';

export default function robots() {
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
