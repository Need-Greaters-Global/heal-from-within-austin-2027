// The Wellness Lounge liability waiver — text, version and the rule for what
// counts as signed. Pure, shared by the booking form (client), the booking API
// (server) and the team list.
//
// ⚠️ PLACEHOLDER TEXT. Sara's Sep 3 2026 scope: "do not finalize wellness copy
// until Baker clears the language around promoting the services and supplies
// the waivers." The paragraphs below are a standard consent so the capture
// works end to end; swap them for Baker's wording and bump WAIVER_VERSION so
// bookings made against the draft stay marked as such.

export const WAIVER_VERSION = '2026-09-10-draft'

export const WAIVER_TITLE = 'Wellness Lounge Consent and Release'

export const WAIVER_PARAGRAPHS = [
  'I am voluntarily requesting a wellness service (a Wellness IV, a Longevity Quotient assessment, or an optional injection) from Agentis Longevity at the PepMed 2026 Wellness Lounge, Four Seasons Hotel Washington, DC, on September 17 or 18, 2026.',
  'I understand these services are provided by licensed clinicians employed or engaged by Agentis Longevity, not by the American Academy of Peptide Medicine, and that they are not a substitute for care from my own physician. I will disclose my relevant medical history, allergies, current medications and any pregnancy to the clinical team before treatment, and I understand the team may decline to treat me.',
  'I understand that intravenous therapy and injections carry risks that include discomfort, bruising, infection, allergic reaction and, rarely, more serious complications, and that assessment results are informational and not a diagnosis.',
  'To the fullest extent permitted by law, I release the American Academy of Peptide Medicine, PepMed 2026, DH Events, the Four Seasons Hotel Washington, DC, and their officers, staff and volunteers from any claim arising from my participation, except for their own gross negligence or wilful misconduct. Claims relating to the clinical service itself are between me and Agentis Longevity.',
  'I consent to my name, contact details and booking being shared with the Agentis clinical team so they can prepare for my appointment, and I understand they will keep a record of any treatment I receive.',
]

const collapse = (value) => String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase()

// A booking is signed when the box is ticked and the typed signature is the
// attendee's own name as entered on the form. Returns { ok, error }.
export function validateWaiver({ accepted, signature, firstName, lastName }) {
  if (accepted !== true) {
    return { ok: false, error: 'Please read and accept the consent and release to book.' }
  }
  const typed = collapse(signature)
  if (!typed) {
    return { ok: false, error: 'Please type your full name to sign the consent and release.' }
  }
  if (typed !== collapse(`${firstName} ${lastName}`)) {
    return { ok: false, error: 'The signature must match the name on the booking.' }
  }
  return { ok: true, error: null }
}

// The fields stored on the booking for a signed waiver.
export function waiverRecord(signature, now = new Date()) {
  return {
    waiverAcceptedAt: now,
    waiverVersion: WAIVER_VERSION,
    waiverSignature: String(signature).trim().replace(/\s+/g, ' ').slice(0, 240),
  }
}

export const isWaiverSigned = (booking) => Boolean(booking?.waiverAcceptedAt)
