// What search engines are told about the site, in one place. No Next.js in
// here, so the tests can read it.
import { CONFERENCE } from '../components/ComingSoon/conference.js'
import { SITE_URL, absoluteUrl } from './site.js'

// THE ONE SWITCH. Heal From Within has not been announced, and until it is
// nothing here should be in a search index: the pages are still drafts, and a
// search result is a publication. robots.txt, the noindex on every page and
// the sitemap all read this, so the day it becomes true they turn together.
export const ANNOUNCED = false

// Google cuts at about 160 characters. The conference's name is left out
// because the title above it in a search result already says it.
export const DESCRIPTION = `${CONFERENCE.statement}. ${CONFERENCE.dateline}, ${CONFERENCE.venue.join(', ')}.`

// Every page a search engine should index, and nothing else. / is absent
// because it redirects to /coming-soon; swap the two when the poster moves to
// the root. /privacy and /terms are absent because they are noindex, and a
// noindex page named in a sitemap is a contradiction. /register joins when
// registration opens; until then it redirects.
//
// No <lastmod>: nothing here tracks a real modified date, and a made-up one is
// a value Google is told to distrust.
const PAGES = [
  { path: '/coming-soon', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/sponsorship', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/contact', changeFrequency: 'yearly', priority: 0.4 },
]

export const sitemapEntries = (announced = ANNOUNCED) =>
  announced ? PAGES.map(({ path, ...rest }) => ({ url: absoluteUrl(path), ...rest })) : []

export function robotsRules(announced = ANNOUNCED) {
  // No sitemap is advertised while everything is closed.
  if (!announced) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // The dashboard, the API, and two confirmations only reached after a
        // payment. /invite/* is not named: its address is the credential, and
        // this file is public.
        disallow: ['/admin', '/api/', '/register/success', '/sponsors/thank-you'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}

// The site's own name, for the line Google prints above a result. No publisher:
// which organization runs the conference is still Sara's to say.
export const websiteLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Heal From Within',
  alternateName: 'Heal From Within 2027',
  url: absoluteUrl('/'),
})
