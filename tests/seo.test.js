import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ANNOUNCED, DESCRIPTION, robotsRules, sitemapEntries, websiteLd } from '../src/lib/seo.js'
import { SITE_URL } from '../src/lib/site.js'

test('the site stays out of search until it is announced', () => {
  assert.equal(ANNOUNCED, false)
  assert.deepEqual(robotsRules(false), { rules: [{ userAgent: '*', disallow: '/' }] })
  assert.deepEqual(sitemapEntries(false), [])
})

test('once announced, crawlers are let in and shown the sitemap', () => {
  const { rules, sitemap } = robotsRules(true)
  assert.equal(rules[0].allow, '/')
  assert.ok(rules[0].disallow.includes('/admin'))
  assert.equal(sitemap, `${SITE_URL}/sitemap.xml`)
})

test('the sitemap names the public pages and none that is hidden or redirected', () => {
  const paths = sitemapEntries(true).map(({ url }) => url.replace(SITE_URL, ''))
  assert.deepEqual(paths, ['/coming-soon', '/sponsorship', '/contact'])
})

test('the description fits a search result and still says what, when and where', () => {
  assert.ok(DESCRIPTION.length <= 160, `${DESCRIPTION.length} characters`)
  for (const fact of ['peptides', 'April 19 and 20, 2027', 'Austin, Texas']) assert.ok(DESCRIPTION.includes(fact))
})

test('the site is named, with no organizer claimed', () => {
  const ld = websiteLd()
  assert.equal(ld['@type'], 'WebSite')
  assert.equal(ld.name, 'Heal From Within')
  assert.equal(ld.publisher, undefined)
})
