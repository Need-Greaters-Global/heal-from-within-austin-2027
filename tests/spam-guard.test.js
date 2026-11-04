import { test } from 'node:test'
import assert from 'node:assert/strict'
import { looksGenerated, spamReason, MIN_FILL_MS } from '../src/lib/spam-guard.js'

// The strings below marked "real" are taken verbatim from the campaign that
// has been filling ContactMessage since Oct 19 2026. Nothing here identifies a
// person: the bot generates every field it fills.

test('a random mixed-case token is recognised as generated', () => {
  assert.equal(looksGenerated('BoyFVgpxIKqgyduUIhEvPI'), true) // real
  assert.equal(looksGenerated('tKpgHIUVrGNZKAMyvVotNcti'), true) // real
  assert.equal(looksGenerated('rBjKywcLiWTqJBzWKGGRqC'), true) // real, message field
})

test('a short single-word name is left alone', () => {
  // Every real one-word name in the table is short: the bot never is.
  for (const name of ['Laura', 'Pep', 'Ana', 'Invite', 'Test123']) {
    assert.equal(looksGenerated(name), false, name)
  }
})

test('anything containing whitespace is left alone', () => {
  assert.equal(looksGenerated('Christopher Robinson'), false)
  assert.equal(looksGenerated('Tony Tang, PhD'), false)
  assert.equal(looksGenerated('Hello, is there a remote attendance option?'), false)
})

test('a long URL is not mistaken for generated text', () => {
  // A real submission put a bare URL in a field. It has no spaces and a low
  // vowel ratio, so a vowel test on its own would have dropped a real message.
  assert.equal(looksGenerated('https://www.minorityprogrammers.com/'), false)
  assert.equal(looksGenerated('www.conference-registration-desk.org'), false)
})

test('an email address typed into a name field is not generated text', () => {
  assert.equal(looksGenerated('christopher@hopkinsmedicine.org'), false)
})

test('a name in a script without upper and lower case is left alone', () => {
  // Case transitions and Latin vowels say nothing about these, so the
  // heuristic must decline to judge rather than guess.
  assert.equal(looksGenerated('山田太郎のメッセージです'), false)
  assert.equal(looksGenerated('Чобаноглуфырат'), false)
})

test('a filled honeypot is spam', () => {
  assert.equal(spamReason({ name: 'Laura', message: 'Hi there', hp_field: 'http://x' }), 'honeypot')
})

test('a submit faster than a person can type is spam', () => {
  assert.equal(spamReason({ name: 'Laura', message: 'Hi there', elapsedMs: 120 }), 'instant-submit')
  assert.equal(spamReason({ name: 'Laura', message: 'Hi there', elapsedMs: MIN_FILL_MS + 1 }), null)
})

test('a missing elapsedMs is allowed through', () => {
  // The conference mobile app posts to this same endpoint and sends no
  // timing field. Failing closed here would silently break every in-app
  // message, so the content checks carry that path instead.
  assert.equal(spamReason({ name: 'Laura', message: 'Hi there' }), null)
  assert.equal(spamReason({ name: 'Laura', message: 'Hi there', elapsedMs: 'nonsense' }), null)
})

test('a generated name is spam even when every other field looks ordinary', () => {
  assert.equal(
    spamReason({ name: 'xccWFXGbSoILrFKxJnF', message: 'Please send me the brochure.' }),
    'generated-name',
  )
})

test('a generated message is spam', () => {
  assert.equal(
    spamReason({ name: 'Jane Whitfield', message: 'lEorXYFvDVGPZwWDLpcND' }),
    'generated-message',
  )
})

test('an ordinary submission is not spam', () => {
  assert.equal(
    spamReason({
      name: 'Amanda Martin',
      email: 'amanda@example.org',
      organization: 'Revelation Pharma',
      message: 'Will this meeting be streamed live?',
      elapsedMs: 14000,
    }),
    null,
  )
})

test('a submission with no message at all is not spam', () => {
  // The message field is optional on the form and several real senders left
  // it empty.
  assert.equal(spamReason({ name: 'Gurinder Sandhu', message: '', elapsedMs: 9000 }), null)
  assert.equal(spamReason({ name: 'Gurinder Sandhu', elapsedMs: 9000 }), null)
})
