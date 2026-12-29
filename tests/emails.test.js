import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderCampaignHtml, renderCampaignText } from '../src/lib/emails/campaign.js'
import { waitlistEmail } from '../src/lib/emails/waitlist.js'
import { contactReceivedEmail } from '../src/lib/emails/contact-received.js'

const UNSUBSCRIBE = 'https://example.com/api/unsubscribe?e=a%40b.co&t=x'
const OLD_NAME = /pepmed|academy of peptide|washington/i

const campaign = (bodyHtml) => ({
  bodyHtml,
  recipient: { email: 'a@b.co' },
  unsubscribeUrl: UNSUBSCRIBE,
  siteUrl: 'https://example.com',
})

test('a campaign goes out under this conference, in every layout', () => {
  for (const out of [
    renderCampaignHtml(campaign('Hello')),
    renderCampaignHtml(campaign('<!-- full-bleed --><p>Hello</p>')),
    renderCampaignText(campaign('Hello')),
  ]) {
    assert.match(out, /Heal From Within/)
    assert.match(out, /April 19 and 20, 2027/)
    assert.match(out, /api\/unsubscribe/)
    assert.doesNotMatch(out, OLD_NAME)
  }
})

test('the waitlist confirmation names the conference and carries the opt-out', () => {
  const mail = waitlistEmail({ unsubscribeUrl: UNSUBSCRIBE, siteUrl: 'https://example.com' })
  for (const part of [mail.html, mail.text]) {
    assert.match(part, /Heal From Within/)
    assert.match(part, /Four Seasons Hotel/)
    assert.match(part, /api\/unsubscribe/)
    assert.doesNotMatch(part, OLD_NAME)
    assert.doesNotMatch(part, /—|–/)
  }
  assert.equal(mail.headers['List-Unsubscribe'], `<${UNSUBSCRIBE}>`)
  assert.match(mail.html, /&amp;t=x/)
})

test('the contact and sponsorship confirmations name the conference', () => {
  for (const topic of [undefined, 'sponsorship']) {
    const mail = contactReceivedEmail({ topic, siteUrl: 'https://example.com' })
    for (const part of [mail.html, mail.text]) {
      assert.match(part, /Heal From Within/)
      assert.match(part, /April 19 and 20, 2027/)
      assert.match(part, /Four Seasons Hotel/)
      assert.doesNotMatch(part, OLD_NAME)
      assert.doesNotMatch(part, /—|–/)
    }
  }
})

test('only a sponsorship inquiry is answered about the expo hall', () => {
  const site = { siteUrl: 'https://example.com' }
  const plain = contactReceivedEmail(site)
  assert.match(contactReceivedEmail({ ...site, topic: 'sponsorship' }).text, /expo hall/)
  assert.doesNotMatch(plain.text, /expo hall/)
  assert.deepEqual(contactReceivedEmail({ ...site, topic: '<b>x</b>' }), plain)
})
