// Content and behaviour checks for the public contact form.
//
// WHY THIS EXISTS. From Oct 19 2026 a bot has posted to /api/contact one to
// eight times a day, and every one of those 48 submissions reached Sara's and
// Ali's inboxes. The existing rate limits could never have caught it: they
// allow 3 per five minutes per sender and this arrives hours apart from a
// different address each time. Rate limiting answers "too fast"; this answers
// "not written by a person".
//
// WHAT THE CAMPAIGN LOOKS LIKE. Name and message are each a single run of
// 16 to 24 letters with randomised capitalisation and no spaces
// ("BoyFVgpxIKqgyduUIhEvPI"), and the organisation is one invented word plus
// " LLC". The email addresses are real harvested ones, so they are no help.
//
// HOW THE THRESHOLDS WERE SET. Measured against all 86 rows in the table, 38
// genuine and 48 from the campaign:
//
//   genuine  names:  one-word names are at most 5 characters; longer ones all
//                    contain a space; case transitions at most 6
//   campaign names:  16 characters at minimum, never a space, at least 5 case
//                    transitions
//   genuine  bodies: every body with no whitespace is 7 characters or fewer
//   campaign bodies: 16 characters at minimum, never a space, at least 4 case
//                    transitions
//
// So "no whitespace, 12 or more characters, randomised case" separates the two
// sets completely: 48 of 48 campaign rows, 0 of 38 genuine rows.
//
// WHAT IS DELIBERATELY NOT CHECKED. The organisation field, even though
// "Xxxxx LLC" matches all 48 and none of the genuine rows. It is a signature
// of this one campaign rather than of machine-written text, and a real company
// may well be "Peptide Health LLC". Narrow signatures age badly; the shape of
// the text does not.

// A run this short is an ordinary word. The longest genuine single-token name
// in the table is 5 characters and the longest genuine single-token body is 7,
// so 12 leaves a wide margin on the real data.
const MIN_GENERATED_LENGTH = 12

// Below this many letters there is not enough text to judge, and what is left
// is usually an identifier a person typed: an order number, a phone number.
const MIN_LETTERS = 8

// The campaign's lowest is 4. Genuine single-token text never gets near it,
// because people do not capitalise mid-word.
const MIN_CASE_TRANSITIONS = 4

// A fallback for a bot that stops randomising case: English text does not run
// this dry. A bare URL sits around 0.23, which is why the bar is lower than it
// looks.
const MAX_VOWEL_RATIO = 0.2

// Nobody reads a form, types a name, an address and a message in under a
// second and a half.
export const MIN_FILL_MS = 1500

function caseTransitions(letters) {
  let count = 0
  for (let i = 1; i < letters.length; i += 1) {
    const before = letters[i - 1]
    const after = letters[i]
    if ((before === before.toUpperCase()) !== (after === after.toUpperCase())) count += 1
  }
  return count
}

function vowelRatio(letters) {
  if (letters.length === 0) return 1
  return (letters.match(/[aeiou]/gi) || []).length / letters.length
}

/**
 * True when a value reads as machine-generated rather than typed.
 *
 * Says false whenever it cannot tell, which is the only safe direction: this
 * runs on the one channel a stranger has to reach the organisers, and a
 * dropped real message is never seen by anyone.
 */
export function looksGenerated(value) {
  const text = typeof value === 'string' ? value.trim() : ''

  // People put spaces in what they write. The campaign never does.
  if (text.length < MIN_GENERATED_LENGTH || /\s/.test(text)) return false

  const letters = text.replace(/[^\p{L}]/gu, '')
  if (letters.length < MIN_LETTERS) return false

  // Only judge text that is entirely A-Z. Both tests below are meaningless
  // outside the Latin alphabet: a script with no capitals reports zero case
  // transitions and zero Latin vowels, which would flag an ordinary Japanese
  // or Cyrillic name as generated.
  if (letters.replace(/[^A-Za-z]/g, '').length !== letters.length) return false

  // A URL or an email address is a long unspaced Latin run too, and a real
  // sender put each of those in a field. Both carry punctuation that
  // generated names do not, so the shape of the whole string settles it.
  if (/[@/:]/.test(text)) return false

  return caseTransitions(letters) >= MIN_CASE_TRANSITIONS || vowelRatio(letters) < MAX_VOWEL_RATIO
}

/**
 * Why a submission should be dropped, or null to let it through.
 *
 * Returns a reason rather than a boolean so the caller can log which check
 * fired. When the campaign adapts, the logs say what it adapted to.
 */
export function spamReason(body = {}) {
  // Checked first so a bot gets the same answer however else it is shaped.
  if (typeof body.hp_field === 'string' && body.hp_field.trim()) return 'honeypot'

  const elapsed = Number(body.elapsedMs)
  // Only judged when it is actually there. The conference mobile app posts to
  // this same endpoint and sends no timing field, so treating "absent" as
  // "instant" would silently swallow every message sent from the app.
  if (Number.isFinite(elapsed) && elapsed < MIN_FILL_MS) return 'instant-submit'

  if (looksGenerated(body.name)) return 'generated-name'
  if (looksGenerated(body.message)) return 'generated-message'

  return null
}
