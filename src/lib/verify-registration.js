// Authoritative eligibility decision (server-only).
//
// Called from /api/checkout before a Registration row is written. The client
// runs the same rules for live feedback, but only this result is ever stored.

import { lookupNpi, namesMatch } from '@/lib/npi'
import {
  STATUS,
  MANUAL_REVIEW_CONTACT,
  verificationFor,
  isValidNpiFormat,
  emailMatchesDomains,
  emailDomain,
} from '@/lib/verification'

export async function verifyRegistration({ ticketId, email, firstName, lastName, npi }) {
  const rule = verificationFor(ticketId)

  if (!rule) {
    return { ok: true, status: STATUS.NOT_REQUIRED, type: null, value: null, note: null }
  }

  if (rule.kind === 'npi') {
    return verifyNpi({ npi, firstName, lastName })
  }

  return verifyEmailDomain({ rule, email })
}

async function verifyNpi({ npi, firstName, lastName }) {
  const value = String(npi ?? '').trim()

  if (!isValidNpiFormat(value)) {
    return {
      ok: false,
      error: 'Please enter a valid 10-digit NPI number.',
    }
  }

  const result = await lookupNpi(value)

  // Registry down — take the payment, hold the registration for review rather
  // than turning away a legitimate clinician over an outage on CMS's side.
  if (!result.ok && result.unavailable) {
    return {
      ok: true,
      status: STATUS.PENDING,
      type: 'npi',
      value,
      note: 'NPI registry unreachable at registration — needs manual check.',
    }
  }

  if (!result.found) {
    return {
      ok: false,
      error: `No record found for NPI ${value}. Please check the number, or contact ${MANUAL_REVIEW_CONTACT}.`,
    }
  }

  const registryName = `${result.firstName} ${result.lastName}`.trim()
  const matched =
    namesMatch(lastName, result.lastName) && namesMatch(firstName, result.firstName)

  if (!matched) {
    return {
      ok: true,
      status: STATUS.PENDING,
      type: 'npi',
      value,
      note: `NPI ${value} is registered to ${registryName}${result.credential ? `, ${result.credential}` : ''} — name does not match the registrant.`,
    }
  }

  return {
    ok: true,
    status: STATUS.AUTO_APPROVED,
    type: 'npi',
    value,
    note: `NPI ${value} — ${registryName}${result.credential ? `, ${result.credential}` : ''}${result.taxonomy ? ` · ${result.taxonomy}` : ''}`,
  }
}

function verifyEmailDomain({ rule, email }) {
  const domains = rule.domains.join(' or ')

  if (emailMatchesDomains(email, rule.domains)) {
    return {
      ok: true,
      status: STATUS.AUTO_APPROVED,
      type: 'email-domain',
      value: emailDomain(email),
      note: `Verified by ${emailDomain(email)} address.`,
    }
  }

  if (!rule.allowManualReview) {
    return {
      ok: false,
      error: `This rate requires a ${domains} email address. If you qualify but don't have one, contact ${MANUAL_REVIEW_CONTACT}.`,
    }
  }

  return {
    ok: true,
    status: STATUS.PENDING,
    type: 'email-domain',
    value: emailDomain(email),
    note: `Registered with ${emailDomain(email) || 'an unrecognized domain'} rather than ${domains} — needs manual check.`,
  }
}
