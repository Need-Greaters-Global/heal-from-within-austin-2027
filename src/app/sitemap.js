import { SITE_URL } from '@/lib/site';

// Every page a search engine should index, and nothing else.
//
// Deliberately absent:
//   /admin              private dashboard
//   /api/*              not pages
//   /sponsors           307s to / while sponsorship is off the public site
//                       (see the redirect in next.config.mjs); put it back here
//                       when that redirect is removed
//   /register, /store   307 to / since PepMed 2026 ended (same file); so do
//   /exhibit, /lounge   /exhibit, /lounge and /invite/*
//   /sponsors/thank-you  post-transaction confirmation
//   /register/success    post-checkout confirmation, needs a Stripe session id
//   /invite/*            personal invitations; the path IS the credential, so
//                        it is kept out of here and marked noindex on the page
//                        rather than named in robots.txt, which would publish
//                        the very address it is meant to protect
//   /contact            now the Heal From Within page and marked noindex until
//                       the conference is announced; a noindex page named in a
//                       sitemap is a contradiction, so it comes out and goes
//                       back when Austin goes public
//   /coming-soon        the Austin poster, also noindex for the same reason
//   /sponsorship        the Austin expo hall page, likewise
//
// No <lastmod> is emitted. Nothing here tracks a real per-page modified date,
// and stamping every URL with the build time would be a value Google is told to
// distrust. Omitting it is better than inventing it.
const ROUTES = [
  { path: '/', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/app', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/pepcheck', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.2 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.2 },
];

export default function sitemap() {
  return ROUTES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));
}
