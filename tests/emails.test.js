import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderCampaignHtml, renderCampaignText } from '../src/lib/emails/campaign.js'
import { waitlistEmail } from '../src/lib/emails/waitlist.js'
import { contactReceivedEmail } from '../src/lib/emails/contact-received.js'
import { withLogo } from '../src/lib/emails/logo.js'
import { sponsorFollowUpEmail, sponsorPaymentEmail } from '../src/lib/emails/sponsor.js'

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

test('the emails to a sponsor name this conference and escape what was typed', () => {
  const typed = { contactName: 'Ann <b>', companyName: 'A & B' }
  const mails = [
    sponsorFollowUpEmail(typed),
    sponsorFollowUpEmail({ ...typed, note: 'First <i>line</i>\nSecond' }),
    sponsorPaymentEmail({ ...typed, tier: 'Gold', amount: 1500000, url: 'https://example.com/pay' }),
  ]
  for (const mail of mails) {
    for (const part of [mail.subject, mail.html, mail.text]) {
      assert.match(part, /Heal From Within/)
      assert.doesNotMatch(part, OLD_NAME)
      assert.doesNotMatch(part, /—|–/)
    }
    assert.match(mail.html, /Ann &lt;b&gt;/)
    assert.match(mail.text, /conference@healfromwithin\.org/)
  }
  assert.match(mails[1].html, /First &lt;i&gt;line&lt;\/i&gt;<br \/>Second/)
  assert.match(mails[2].text, /\$15,000/)
})

test('an email that shows the logo carries it, and one that does not is left alone', () => {
  const site = { siteUrl: 'https://example.com' }
  for (const mail of [
    contactReceivedEmail(site),
    waitlistEmail({ ...site, unsubscribeUrl: UNSUBSCRIBE }),
    sponsorFollowUpEmail({ contactName: 'Ann' }),
  ]) {
    const { attachments } = withLogo(mail)
    assert.equal(attachments.length, 1)
    assert.ok(mail.html.includes(`src="cid:${attachments[0].contentId}"`))
    assert.equal(Buffer.from(attachments[0].content, 'base64').subarray(1, 4).toString(), 'PNG')
  }
  const plain = { html: '<p>Hello</p>' }
  assert.equal(withLogo(plain), plain)
})
