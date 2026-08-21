'use client'

import { useState, useRef } from 'react'
import { emailMatchesDomains } from '@/lib/verification'
import { LINK_CONTACT } from '@/lib/invite-link-format'

// The sign-up half of an invitation link.
//
// Deliberately not the register page's form: there is no tier to choose, no
// price, no Stripe, and no invitation-code box — the link itself is the
// invitation. What is left is the shortest form that still produces a badge.
//
// Styling is register.css on purpose (imported by the page). Sara asked for a
// page that "looks like it's part of that event"; sharing the stylesheet is
// what keeps that true the next time the conference site is restyled.

const ROLES = [
  { value: 'policy', label: 'Policy / Legislative' },
  { value: 'physician', label: 'Physician (MD/DO)' },
  { value: 'pharmacist', label: 'Pharmacist' },
  { value: 'researcher', label: 'Researcher' },
  { value: 'manufacturer', label: 'Manufacturer' },
  { value: 'student', label: 'Student / Resident' },
  { value: 'other', label: 'Other' },
]

export default function InviteForm({ link, onExhausted }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('policy')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const formRef = useRef(null)

  const needsDomain = link.domains.length > 0
  // Advisory only — /api/invite-register re-checks against the stored rule,
  // and it is that check, not this one, that decides who gets a free seat.
  const domainOk = needsDomain && emailMatchesDomains(email, link.domains)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const form = formRef.current
    const firstName = form.firstName.value.trim()
    const lastName = form.lastName.value.trim()
    const organization = form.organization.value.trim()
    const address = email.trim()

    if (!firstName || !lastName || !address) {
      setError('Please fill in all required fields.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError('Please enter a valid email address.')
      return
    }
    if (needsDomain && !domainOk) {
      setError(
        `This invitation is limited to ${link.domainLabel} email addresses. ` +
        `If you qualify but don't have one, email ${LINK_CONTACT}.`
      )
      return
    }

    setSubmitting(true)

    // Every await below can reject outright on a dropped connection. Without
    // this the rejection escapes and the button sits on "Registering…" with no
    // error and no way back.
    try {
      const res = await fetch('/api/invite-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          lastName,
          email: address,
          organization,
          role,
          // The path is the whole credential; the code behind it never reaches
          // the browser.
          linkPath: link.path,
        }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        // The last seat can go while this form is being filled in. Swap the
        // page for the "all claimed" panel rather than leaving someone
        // retrying a button that can no longer succeed.
        if (data.state === 'full' || data.state === 'expired' || data.state === 'disabled') {
          onExhausted(data.state)
          return
        }
        setError(data.error || 'Something went wrong.')
        setSubmitting(false)
        return
      }

      setSuccess(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      console.error('invite registration failed:', err)
      setError('We couldn\'t reach the server. Please check your connection and try again.')
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="rp-success">
        <svg viewBox="0 0 50 50" width="64" height="64">
          <circle cx="25" cy="25" r="22" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
          <path d="M15 26l7 7 13-14" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h1 className="rp-success__title">You&rsquo;re Registered</h1>
        <p className="rp-success__text">
          Your complimentary registration for PepMed 2026 — the Regenerative Health World
          Congress — is confirmed. A confirmation email is on its way to {email}.
        </p>
        <p className="rp-success__date">
          {link.ticketAccess || 'September 17–18, 2026'} &middot; Washington, DC
        </p>
        <a href="/" className="rp-success__link">Back to Home</a>
      </div>
    )
  }

  return (
    <div className="rp-main__form-card">
      <h2 className="rp-main__form-title">Claim Your Seat</h2>

      <form className="rp-form" ref={formRef} onSubmit={handleSubmit}>
        <div className="rp-form__row">
          <div className="rp-form__field">
            <label className="rp-form__label" htmlFor="il-first">First Name *</label>
            <input id="il-first" type="text" name="firstName" className="rp-form__input" autoComplete="given-name" />
          </div>
          <div className="rp-form__field">
            <label className="rp-form__label" htmlFor="il-last">Last Name *</label>
            <input id="il-last" type="text" name="lastName" className="rp-form__input" autoComplete="family-name" />
          </div>
        </div>

        <div className="rp-form__field">
          <label className="rp-form__label" htmlFor="il-email">
            {needsDomain ? `Email * (${link.domainLabel} required)` : 'Email *'}
          </label>
          <input
            id="il-email"
            type="email"
            name="email"
            className="rp-form__input"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {needsDomain && (
            <p className={`rp-form__check ${domainOk ? 'rp-form__check--ok' : ''}`}>
              {domainOk
                ? `✓ Verified — your confirmation and badge are sent here.`
                : `Register with your ${link.domainLabel} address — your confirmation and badge are sent there.`}
            </p>
          )}
        </div>

        <div className="rp-form__field">
          <label className="rp-form__label" htmlFor="il-org">Office / Organization</label>
          <input id="il-org" type="text" name="organization" className="rp-form__input" autoComplete="organization" />
        </div>

        <div className="rp-form__field">
          <label className="rp-form__label">Role</label>
          <div className="rp-dropdown">
            <button
              type="button"
              className="rp-dropdown__trigger rp-dropdown__trigger--selected"
              onClick={() => setDropdownOpen((prev) => !prev)}
              onBlur={() => setTimeout(() => setDropdownOpen(false), 120)}
              aria-expanded={dropdownOpen}
            >
              <span>{ROLES.find((r) => r.value === role)?.label}</span>
              <svg className={`rp-dropdown__chevron ${dropdownOpen ? 'rp-dropdown__chevron--open' : ''}`} width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M4 5.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {dropdownOpen && (
              <div className="rp-dropdown__menu">
                {ROLES.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    className={`rp-dropdown__option ${role === value ? 'rp-dropdown__option--active' : ''}`}
                    onClick={() => { setRole(value); setDropdownOpen(false) }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rp-form__total">
          <span className="rp-form__total-label">{link.ticketLabel}</span>
          <span className="rp-form__total-price">Complimentary</span>
        </div>

        <p className="rp-form__fine">
          No payment is required and no card is collected.
        </p>

        {error && <div className="rp-form__error">{error}</div>}

        <button type="submit" className="rp-form__submit" disabled={submitting}>
          {submitting ? 'Registering…' : 'Complete Registration'}
        </button>
      </form>
    </div>
  )
}
