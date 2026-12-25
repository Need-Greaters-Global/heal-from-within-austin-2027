import { CONFERENCE } from '../components/ComingSoon/conference.js'

// Eligibility rules for the discounted registration tiers.
//
// Source: Sara Totri call, Jul 31 2026. Medical is verified against the public
// NPI registry; Government and Student are verified by the domain of the
// registrant's own email address — the confirmation email (and badge QR) is
// sent there, so controlling that mailbox is the proof.
//
// Shared by the client (live feedback) and the server (authoritative check).
// The server NEVER trusts a client-supplied verification result.

export const VERIFICATION = {
  medical: {
    kind: 'npi',
    label: 'NPI Number *',
    placeholder: '10-digit NPI',
    help: 'Checked against the public NPPES registry. Physicians, NPs, and PAs all have one.',
  },
  government: {
    kind: 'email-domain',
    domains: ['.gov', '.mil'],
    label: 'Government email required',
    help: 'Register with your .gov or .mil address — your confirmation and badge are sent there.',
    // Other domains (e.g. state legislatures on non-.gov hosts) are allowed
    // through but held for manual review rather than rejected.
    allowManualReview: true,
  },
  student: {
    kind: 'email-domain',
    domains: ['.edu'],
    label: '.edu email required',
    help: 'Register with your university email address.',
    allowManualReview: false,
  },
}

export const MANUAL_REVIEW_CONTACT = CONFERENCE.contact.email

export const STATUS = {
  NOT_REQUIRED: 'not_required',
  AUTO_APPROVED: 'auto_approved',
  PENDING: 'pending',
  REJECTED: 'rejected',
}

export function verificationFor(ticketId) {
  return VERIFICATION[ticketId] || null
}

// NPIs are always 10 digits. Real validity is decided by the registry lookup,
// not by a local checksum — a bad checksum implementation would lock out
// legitimate clinicians, and the registry is authoritative anyway.
export function isValidNpiFormat(npi) {
  return /^\d{10}$/.test(String(npi ?? '').trim())
}

export function emailDomain(email) {
  const value = String(email ?? '').trim().toLowerCase()
  const at = value.lastIndexOf('@')
  return at === -1 ? '' : value.slice(at + 1)
}

export function emailMatchesDomains(email, domains) {
  const host = emailDomain(email)
  if (!host) return false
  return domains.some((suffix) => host === suffix.slice(1) || host.endsWith(suffix))
}
