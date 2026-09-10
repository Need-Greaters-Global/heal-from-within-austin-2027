// The Wellness Lounge liability waiver — text, version and the rule for what
// counts as signed. Pure, shared by the booking form (client), the booking API
// (server) and the team list.
//
// Text supplied by Dakota Rosebush (AAPM) on 2026-09-10, "AAPM AND ARETE/AGENTIS
// WELLNESS SERVICES — Informed Consent, Assumption of Risk, and Release of
// Liability". Sections 1 to 6 are reproduced as paragraphs; the paper form's
// signature, minor and witness lines are replaced by the typed signature the
// booking form captures. Bump WAIVER_VERSION whenever the wording changes so
// each booking records which text was signed.

export const WAIVER_VERSION = '2026-09-10-aapm-v1'

export const WAIVER_TITLE =
  'AAPM and Arete/Agentis Wellness Services: Informed Consent, Assumption of Risk, and Release of Liability'

export const WAIVER_PARAGRAPHS = [
  'IV Hydration and Nutrient Therapy and Longevity Quotient Services, provided at the AAPM Congress. This form must be read and signed by every patient prior to receiving any service described below. Please read carefully. If you have questions, ask a staff member before signing.',
  '1. Parties and Roles. "Arete/Agentis" refers to Arete/Agentis, an independent wellness provider that designs, administers, supervises, and is solely responsible for the Services described in this document, including its owners, practitioners, employees, contractors, and agents. "AAPM" refers to the American Academy of Peptide Medicine. AAPM does not select, train, supervise, or direct Arete/Agentis personnel; does not design or approve treatment protocols; does not participate in administering IV fluids, infusions, injections, or Longevity Quotient testing; and receives no clinical information. AAPM provides only the physical space/facility in which Arete/Agentis renders the Services. References to the "Services" below mean the services performed by Arete/Agentis, not by AAPM.',
  '2. Description of Services. Arete/Agentis offers elective wellness services that may include: IV Hydration and Nutrient Therapy (IV fluids and IV vitamin/mineral infusions), and Longevity Quotient (a wellness assessment that may include body composition analysis, cognitive testing, grip strength testing, and blood tests performed at an offsite/third-party laboratory). These Services are wellness-oriented and are not a substitute for regular medical care. AAPM does not represent that the Services diagnose, treat, cure, or prevent any disease. Any offsite blood testing is performed by an independent third-party laboratory and is subject to that laboratory\'s own consent, privacy, and result-reporting practices; I understand I may need to sign separate paperwork with that laboratory.',
  '3. Assumption of Risk. I understand that these Services carry inherent risks, including but not limited to: IV/Injection risks such as pain, bruising, redness, or swelling at the injection/infusion site; infection, phlebitis, or vein irritation; allergic or adverse reaction to fluids, vitamins, minerals, or additives; fluid overload, electrolyte imbalance, or vein damage (infiltration/extravasation); dizziness, lightheadedness, or fainting. Longevity Quotient risks such as muscle strain, soreness, or fatigue from grip-strength or body-composition testing; discomfort, bruising, fainting, or (rarely) infection from an offsite blood draw; emotional discomfort or anxiety related to cognitive testing or test results; and the possibility that results are incomplete, inconclusive, or require follow-up with a licensed physician. In rare cases, more serious complications requiring medical attention. I voluntarily choose to receive the Services and knowingly and freely assume all such risks, whether known or unknown, and assume full responsibility for my participation.',
  '4. Release and Waiver of Liability. In consideration of being permitted to receive the Services, I, on behalf of myself and my heirs, executors, administrators, and assigns, hereby release, waive, discharge, and covenant not to sue AAPM, together with their respective owners, officers, employees, contractors, and agents (collectively, the "Released Parties"), from any and all liability, claims, demands, actions, or causes of action arising out of or related to any loss, damage, illness, or injury, including death, that may result from my receipt of the Services or my presence at the AAPM Congress, WHETHER CAUSED BY THE NEGLIGENCE OF THE RELEASED PARTIES OR OTHERWISE, to the fullest extent permitted by applicable law. I specifically acknowledge that AAPM does not perform, supervise, or control the Services, that AAPM\'s only role is providing the space in which Arete/Agentis operates, and that any clinical decisions, techniques, products used, or outcomes are the sole responsibility of Arete/Agentis.',
  '5. Governing Law and Severability. This Agreement shall be governed by the laws of the state in which the Services are provided. If any provision of this Agreement is found unenforceable, the remaining provisions shall remain in full force and effect.',
  '6. Acknowledgment. I have read this entire document, understand its terms, understand that AAPM is providing only the facility and that Arete/Agentis is providing the Services, understand that I am giving up substantial legal rights, and sign it freely and voluntarily without any inducement. Typing my full name below is my signature. If I am under 18, a parent or guardian must sign for me at the Lounge before any service is provided.',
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
