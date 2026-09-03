'use client'

import { useState, useRef, useEffect } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import { TICKETS, purchasableTickets, getTicket, currentAmount, discountedAmount, formatPrice, ticketNote, isEarlyBirdOpen } from '@/lib/tickets'
import { verificationFor, emailMatchesDomains, isValidNpiFormat } from '@/lib/verification'
import { trackPurchase } from '@/lib/analytics'
import { readCodeCookie, clearCodeCookie } from '@/lib/attribution'
import './register.css'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)

const ROLES = [
  { value: 'physician', label: 'Physician (MD/DO)' },
  { value: 'pharmacist', label: 'Pharmacist' },
  { value: 'researcher', label: 'Researcher' },
  { value: 'manufacturer', label: 'Manufacturer' },
  { value: 'policy', label: 'Policy / Legislative' },
  { value: 'student', label: 'Student / Resident' },
  { value: 'other', label: 'Other' },
]

// Workshops and post-event recordings removed per Sara, Aug 4 2026.
//
// Do NOT re-add a recordings line. Sessions ARE recorded, but the client will
// not promise distribution — so the page neither offers them nor claims they
// don't exist. Silence is deliberate.
//
// The "Limited to 300 attendees" cap was also dropped that day: attendance may
// exceed 300. Sponsor-facing "300+" copy is a floor, not a cap, and stays.
const INCLUDES = [
  'Full 2-day conference access (September 17–18)',
  'All keynotes, panels, and sessions',
  'Lunch and refreshments both days',
  'Conference materials, badge, and program',
  'Full access to exhibit hall',
  'Networking reception access',
]

const STRIPE_APPEARANCE = {
  theme: 'flat',
  variables: {
    fontFamily: 'Inter, sans-serif',
    colorPrimary: '#5B9EA5',
    colorBackground: '#FFFFFF',
    colorText: '#1A2B3C',
    colorTextSecondary: '#7A8B9C',
    borderRadius: '0px',
    spacingUnit: '4px',
  },
  rules: {
    '.Input': { borderColor: '#E2E8F0', boxShadow: 'none', padding: '12px' },
    '.Input:focus': { borderColor: '#5B9EA5', boxShadow: 'none' },
    '.Label': {
      fontFamily: '"JetBrains Mono", monospace',
      fontSize: '0.65rem',
      fontWeight: '500',
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: '#7A8B9C',
    },
  },
}

function RegisterForm({ ticket, discount, onDiscountChange, initialCode = '' }) {
  const stripe = useStripe()
  const elements = useElements()
  const [role, setRole] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [npi, setNpi] = useState('')
  const [npiCheck, setNpiCheck] = useState(null)
  const [emailValue, setEmailValue] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [inviteApplied, setInviteApplied] = useState(false)
  const [inviteError, setInviteError] = useState('')

  // Pre-fills the code field from ?code= on a sponsor link. Only ever fills an
  // empty field, so it cannot overwrite something the visitor is mid-way
  // through typing. A discount code will normally already have auto-applied
  // upstairs and this field will be hidden behind the "code applied" panel;
  // this covers the two cases that deliberately do not auto-apply — a comp
  // code, and a code that did not validate — by putting the string in front of
  // the visitor with the Apply button next to it.
  useEffect(() => {
    if (initialCode) setInviteCode((current) => current || initialCode)
  }, [initialCode])
  // Sponsor logo carried by a comp code — discount codes carry theirs on
  // `discount.logo` instead, since that object already tracks the rest of
  // the applied code's identity.
  const [inviteLogo, setInviteLogo] = useState(null)
  const dropdownRef = useRef(null)
  const formRef = useRef(null)
  const chargeAttempted = useRef(false)

  // What the card is actually charged: the tier price, minus an applied
  // percent-off code. The server recomputes both from scratch on submit.
  const payAmount = discountedAmount(currentAmount(ticket), discount?.percentOff)
  const priceLabel = inviteApplied ? 'Complimentary' : formatPrice(payAmount, true)
  // An applied invitation code supersedes the selected tier entirely: the
  // guest is comped, so no tier-eligibility check applies and Stripe is skipped.
  const rule = inviteApplied ? null : verificationFor(ticket.id)
  const needsNpi = rule?.kind === 'npi'
  const needsDomain = rule?.kind === 'email-domain'
  const domainOk = needsDomain && emailMatchesDomains(emailValue, rule.domains)

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Live NPI lookup, debounced. Advisory only — the server re-checks on submit.
  useEffect(() => {
    if (!needsNpi) return
    if (!isValidNpiFormat(npi)) {
      setNpiCheck(null)
      return
    }

    let cancelled = false
    setNpiCheck({ state: 'checking', message: 'Checking the NPI registry…' })

    const timer = setTimeout(async () => {
      const form = formRef.current
      try {
        const res = await fetch('/api/verify-npi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            npi,
            firstName: form?.firstName.value.trim() || '',
            lastName: form?.lastName.value.trim() || '',
          }),
        })
        const data = await res.json()
        if (!cancelled) setNpiCheck(data)
      } catch {
        if (!cancelled) setNpiCheck(null)
      }
    }, 500)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [npi, needsNpi])

  async function handleApplyInvite() {
    setInviteError('')

    // A dropped connection rejects at fetch — without the catch, Apply
    // silently does nothing and the visitor is left staring at the button.
    let data
    try {
      const res = await fetch('/api/verify-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: inviteCode }),
      })
      data = await res.json().catch(() => ({}))
    } catch {
      setInviteError('We couldn\'t reach the server. Please check your connection and try again.')
      return
    }

    if (data.valid) {
      // The same field accepts both kinds of code; percentOff decides the
      // mode. A discount code keeps the paid flow at a reduced price; a comp
      // code (percentOff null) switches the form into complimentary mode.
      if (data.percentOff != null) {
        onDiscountChange({ code: inviteCode, percentOff: data.percentOff, label: data.label, logo: data.logo })
      } else {
        setInviteApplied(true)
        setInviteLogo(data.logo || null)
      }
      setError('')
    } else {
      // The server distinguishes not-a-code from already-used and expired.
      // "Not valid" for a code someone was genuinely sent reads as an accusation.
      setInviteError(data.error || 'That invitation code is not valid.')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!inviteApplied && (!stripe || !elements)) return

    setError('')
    const form = formRef.current
    const firstName = form.firstName.value.trim()
    const lastName = form.lastName.value.trim()
    const email = form.email.value.trim()
    const organization = form.organization.value.trim()

    if (!firstName || !lastName || !email || !role) {
      setError('Please fill in all required fields.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.')
      return
    }
    if (needsNpi && !isValidNpiFormat(npi)) {
      setError('Please enter your 10-digit NPI number.')
      return
    }
    if (needsDomain && !rule.allowManualReview && !emailMatchesDomains(email, rule.domains)) {
      setError(
        `The ${ticket.label} rate requires a ${rule.domains.join(' or ')} email address. ` +
        `If you qualify but don't have one, contact conference@pepmed.org.`
      )
      return
    }

    setSubmitting(true)

    // Every await below can reject outright — a dropped connection, a blocked
    // request, Stripe.js failing to load. Without this the rejection escapes
    // handleSubmit, `submitting` stays true, and the button sits on
    // "Processing..." forever with no error and no way back.
    try {
      await runSubmission({ firstName, lastName, email, organization })
    } catch (err) {
      console.error('registration submit failed:', err)
      setError(
        chargeAttempted.current
          ? 'We lost the connection while finishing your registration. Your card may already have been charged — ' +
            'please check your email for a confirmation before paying again, or contact conference@pepmed.org.'
          : 'We couldn\'t reach the server. Please check your connection and try again.'
      )
      setSubmitting(false)
    }
  }

  async function runSubmission({ firstName, lastName, email, organization }) {
    // Comped guests never touch Stripe — a zero-amount PaymentIntent isn't a
    // thing, so this path writes the registration and sends the email directly.
    if (inviteApplied) {
      const res = await fetch('/api/invite-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, email, organization, role, code: inviteCode }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setError(data.error || 'Something went wrong.')
        setSubmitting(false)
        return
      }

      setSuccess(true)
      // A comp is a conversion worth counting, at a value of zero. The tier is
      // decided server-side for this path (the invitation says which seat it
      // grants), so the selected tier on screen would be the wrong label — it
      // is reported as a comp rather than guessed at.
      trackPurchase({
        registrationId: data.registrationId,
        amountCents: 0,
        ticketId: 'comp',
        ticketLabel: 'Complimentary Registration',
        coupon: inviteCode || undefined,
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    // Card details are validated before anything is written. An incomplete
    // card field used to happen *after* the registration row was created,
    // which left an unpaid row behind and locked the retry out on the unique
    // email. Now a fumbled card costs nothing at all.
    const { error: submitError } = await elements.submit()
    if (submitError) {
      setError(submitError.message)
      setSubmitting(false)
      return
    }

    // Creates the PaymentIntent, verifies eligibility and writes the
    // registration in one call — the only point where an intent is minted.
    const regRes = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        organization,
        role,
        ticketId: ticket.id,
        npi,
        // Only the code string travels; the server resolves what it's worth.
        discountCode: discount?.code || undefined,
      }),
    })
    const regData = await regRes.json().catch(() => ({}))

    if (!regRes.ok || !regData.clientSecret) {
      // A code that went stale between Apply and Pay (spent, revoked,
      // expired) would otherwise wedge the form: the discounted total sticks
      // and every resubmit hits the same rejection. Drop it so the visitor
      // can retry at full price.
      if (regData.discountRejected) {
        onDiscountChange(null)
        setInviteCode('')
        // Drop the cookie as well. A code that has been spent or revoked will
        // keep failing, and leaving it behind would re-apply it on every
        // subsequent page view — wedging the visitor in a loop of a discount
        // that appears, then is refused at the moment they try to pay.
        clearCodeCookie()
      }
      setError(regData.error || 'Something went wrong.')
      setSubmitting(false)
      return
    }

    // From here on the card may actually be charged, which changes what we can
    // safely tell someone when things go wrong.
    chargeAttempted.current = true

    const { error: payError, paymentIntent } = await stripe.confirmPayment({
      elements,
      clientSecret: regData.clientSecret,
      redirect: 'if_required',
    })

    if (payError) {
      setError(payError.message)
      setSubmitting(false)
      return
    }

    if (paymentIntent.status === 'succeeded') {
      // The payment is done; this call only nudges the confirmation email out
      // early. If it fails, the Stripe webhook sends it — so it must never
      // stand between a paid registrant and their success screen.
      await fetch('/api/registration-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentIntentId: paymentIntent.id }),
      }).catch((err) => console.error('confirmation ping failed (webhook will cover it):', err))

      setSuccess(true)
      // The only point at which GA4 learns a registration happened. The amount
      // is recomputed from the catalog rather than read back from Stripe: it is
      // the same figure the PaymentIntent was minted from a moment ago, and a
      // second round-trip has no business standing between a paid registrant
      // and their confirmation screen.
      trackPurchase({
        registrationId: regData.registrationId,
        amountCents: discountedAmount(currentAmount(ticket), discount?.percentOff),
        ticketId: ticket.id,
        ticketLabel: ticket.label,
        coupon: discount?.code,
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    // Anything else (`processing`, `requires_action` that didn't resolve) must
    // still release the button — leaving it on "Processing..." forever reads
    // as a frozen page to someone whose money may already be moving.
    setError(
      'Your payment is still being processed. Please do not pay again — ' +
      'watch for a confirmation email, or contact conference@pepmed.org.'
    )
    setSubmitting(false)
  }

  if (success) {
    return (
      <div className="rp-success">
        <svg viewBox="0 0 50 50" width="64" height="64">
          <circle cx="25" cy="25" r="22" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
          <path d="M15 26l7 7 13-14" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h1 className="rp-success__title">REGISTRATION CONFIRMED</h1>
        <p className="rp-success__text">
          Thank you for registering for PepMed 2026 — the Regenerative Health World Congress.
          A confirmation email has been sent to your inbox.
        </p>
        <p className="rp-success__date">September 17–18, 2026 · Washington, DC</p>
        <a href="/" className="rp-success__link">Back to Home</a>
      </div>
    )
  }

  return (
    <div className="rp-main__form-card">
      <h2 className="rp-main__form-title">Secure Your Spot</h2>

      <form className="rp-form" ref={formRef} onSubmit={handleSubmit}>
        <div className="rp-form__row">
          <div className="rp-form__field">
            <label className="rp-form__label">First Name *</label>
            <input type="text" name="firstName" className="rp-form__input" />
          </div>
          <div className="rp-form__field">
            <label className="rp-form__label">Last Name *</label>
            <input type="text" name="lastName" className="rp-form__input" />
          </div>
        </div>

        <div className="rp-form__field">
          <label className="rp-form__label">
            {needsDomain ? `Email * (${rule.domains.join(' or ')} required)` : 'Email *'}
          </label>
          <input
            type="email"
            name="email"
            className="rp-form__input"
            value={emailValue}
            onChange={(e) => setEmailValue(e.target.value)}
          />
          {needsDomain && (
            <p className={`rp-form__check ${domainOk ? 'rp-form__check--ok' : ''}`}>
              {domainOk ? `✓ ${rule.help}` : rule.help}
            </p>
          )}
        </div>

        {needsNpi && (
          <div className="rp-form__field">
            <label className="rp-form__label">{rule.label}</label>
            <input
              type="text"
              name="npi"
              inputMode="numeric"
              maxLength={10}
              placeholder={rule.placeholder}
              className="rp-form__input"
              value={npi}
              onChange={(e) => setNpi(e.target.value.replace(/\D/g, ''))}
            />
            <p
              className={`rp-form__check ${
                npiCheck?.state === 'verified' ? 'rp-form__check--ok' : ''
              } ${
                npiCheck?.state === 'not-found' || npiCheck?.state === 'invalid'
                  ? 'rp-form__check--bad'
                  : ''
              }`}
            >
              {npiCheck?.state === 'verified' && '✓ '}
              {npiCheck?.message || rule.help}
            </p>
          </div>
        )}

        <div className="rp-form__field">
          <label className="rp-form__label">Organization</label>
          <input type="text" name="organization" className="rp-form__input" />
        </div>

        <div className="rp-form__field" ref={dropdownRef}>
          <label className="rp-form__label">Role *</label>
          <div className="rp-dropdown">
            <button
              type="button"
              className={`rp-dropdown__trigger ${role ? 'rp-dropdown__trigger--selected' : ''}`}
              onClick={() => setDropdownOpen((prev) => !prev)}
            >
              <span>{role ? ROLES.find(r => r.value === role)?.label : 'Select your role'}</span>
              <svg className={`rp-dropdown__chevron ${dropdownOpen ? 'rp-dropdown__chevron--open' : ''}`} width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M4 5.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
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

        <div className="rp-form__invite">
          {inviteApplied ? (
            <p className="rp-form__check rp-form__check--ok">
              {inviteLogo && <img className="rp-form__invite-logo" src={inviteLogo} alt="" />}
              ✓ Invitation code applied — your registration is complimentary.
            </p>
          ) : discount ? (
            <div className="rp-form__invite-row">
              <p className="rp-form__check rp-form__check--ok">
                {discount.logo && <img className="rp-form__invite-logo" src={discount.logo} alt="" />}
                ✓ Code applied — {discount.percentOff}% off
                {discount.label ? ` (${discount.label})` : ''}.
              </p>
              <button
                type="button"
                className="rp-form__invite-btn"
                // Forgets the cookie too, or the code they just removed would
                // reappear on the next page view and read as the site
                // overriding them.
                onClick={() => { onDiscountChange(null); setInviteCode(''); clearCodeCookie() }}
              >
                Remove
              </button>
            </div>
          ) : (
            <>
              <label className="rp-form__label">Invitation Code (optional)</label>
              <div className="rp-form__invite-row">
                <input
                  type="text"
                  className="rp-form__input"
                  placeholder="Enter your code if you have one"
                  value={inviteCode}
                  onChange={(e) => { setInviteCode(e.target.value); setInviteError('') }}
                />
                <button
                  type="button"
                  className="rp-form__invite-btn"
                  onClick={handleApplyInvite}
                  disabled={!inviteCode.trim()}
                >
                  Apply
                </button>
              </div>
              {inviteError && <p className="rp-form__check rp-form__check--bad">{inviteError}</p>}
            </>
          )}
        </div>

        <div className="rp-form__total">
          <span className="rp-form__total-label">
            {inviteApplied ? 'Special Invite' : ticket.label}
          </span>
          <span className="rp-form__total-price">
            {discount && !inviteApplied && (
              <s className="rp-form__total-was">{formatPrice(currentAmount(ticket), true)}</s>
            )}
            {priceLabel}
          </span>
        </div>

        {!inviteApplied && ticketNote(ticket) && (
          <p className="rp-form__fine">
            {ticketNote(ticket)}.{rule && ' Eligibility verified at registration.'}
          </p>
        )}

        {!inviteApplied && (
          <div className="rp-form__payment">
            <PaymentElement />
          </div>
        )}

        {error && <div className="rp-form__error">{error}</div>}

        <button
          type="submit"
          className="rp-form__submit"
          disabled={submitting || (!inviteApplied && !stripe)}
        >
          {submitting
            ? 'Processing...'
            : inviteApplied
              ? 'Complete Registration'
              : `Pay ${priceLabel}`}
        </button>
      </form>
    </div>
  )
}

export default function RegisterPage() {
  const [ticketId, setTicketId] = useState('general')
  // An applied percent-off code: { code, percentOff, label } or null. Lives
  // here rather than in the form because the Elements amount below must match
  // the discounted PaymentIntent, or confirmPayment refuses the mismatch.
  const [discount, setDiscount] = useState(null)
  // The code carried in on the URL, handed to the form so it can pre-fill the
  // field in the cases that do not auto-apply.
  const [urlCode, setUrlCode] = useState('')

  // Applies a partner's discount straight from the link, so a sponsor's call to
  // action is "click here, your 25% is already applied" instead of "go to the
  // site and type CELLOVIANXPEPMED at checkout". That second instruction is why
  // 19 live partner codes had produced 5 redemptions between them.
  //
  // Advisory only. /api/verify-invite spends nothing, and /api/checkout
  // re-resolves the code and its percentage server-side — the price shown here
  // is never trusted to become the price charged.
  useEffect(() => {
    // window.location rather than useSearchParams(), which would oblige this
    // route to carry a Suspense boundary to read a value that is not needed
    // until after hydration anyway.
    //
    // Falls back to the cookie the proxy set, which is what makes a sponsor's
    // discount survive the visitor reading the programme and the venue page
    // before they buy. Without the fallback the code applied exactly once, on
    // the single page load that carried ?code=, and anyone who looked around
    // first was silently charged full price.
    const code = new URLSearchParams(window.location.search).get('code') || readCodeCookie()
    if (!code) return
    setUrlCode(code)

    let cancelled = false

    ;(async () => {
      try {
        const res = await fetch('/api/verify-invite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code }),
        })
        const data = await res.json().catch(() => ({}))
        if (cancelled) return

        // Only percent-off codes apply themselves. A comp code is worth a whole
        // $750–1,000 ticket, and a URL is forwardable — so a comp arriving this
        // way is left for the visitor to apply deliberately, never granted by a
        // link someone passed on. An invalid code is likewise left in the field
        // rather than announced as an error the moment the page opens.
        if (data.valid && data.percentOff != null) {
          setDiscount({ code, percentOff: data.percentOff, label: data.label, logo: data.logo })
        }
      } catch {
        // No auto-apply, nothing broken: the field is pre-filled and Apply
        // still works. Never surface this — the visitor did not ask for it.
      }
    })()

    return () => { cancelled = true }
  }, [])

  // Fall back to General if the current selection is no longer available.
  const available = purchasableTickets()
  const selectableId = available.some((t) => t.id === ticketId) ? ticketId : 'general'
  const selected = getTicket(selectableId)

  // Deferred intent: the form renders straight away from the catalog price and
  // no PaymentIntent exists until the visitor actually pays. Switching tiers is
  // now a local state change — it used to fire a server round-trip each time,
  // which both burned the rate limit and littered Stripe with dead intents.
  const elementsOptions = {
    mode: 'payment',
    amount: discountedAmount(currentAmount(selected), discount?.percentOff),
    currency: 'usd',
    paymentMethodTypes: ['card'],
    appearance: STRIPE_APPEARANCE,
  }

  return (
    <>
      <Navbar dark={false} />
      <div className="rp-hero">
        <div className="rp-hero__inner">
          <span className="rp-hero__label">September 17–18, 2026 &middot; Washington, DC</span>
          <h1 className="rp-hero__title">REGISTER</h1>
        </div>
      </div>

      <section className="rp-main">
        <div className="rp-main__inner">
          <div className="rp-main__content">
            <div className="rp-main__left">
              <div className="rp-main__tickets">
                <span className="rp-main__label">Select Registration</span>
                <div className="rp-tickets" role="radiogroup" aria-label="Registration type">
                  {TICKETS.map((t) => {
                    const isAvailable = available.some((a) => a.id === t.id)
                    const isSelected = t.id === selectableId

                    if (!isAvailable) return null

                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`rp-ticket ${isSelected ? 'rp-ticket--selected' : ''}`}
                        onClick={() => setTicketId(t.id)}
                      >
                        <div className="rp-ticket__main">
                          <span className="rp-ticket__name">{t.label}</span>
                          <span className="rp-ticket__note">{ticketNote(t)}</span>
                        </div>
                        <span className="rp-ticket__price">{formatPrice(currentAmount(t))}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="rp-main__includes">
                <span className="rp-main__label">What's Included</span>
                <ul className="rp-main__list">
                  {INCLUDES.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rp-main__note">
                <span className="rp-main__label">Important</span>
                <p className="rp-main__note-text">
                  {isEarlyBirdOpen() && 'Early Bird pricing closes August 10, 2026 — every rate goes up after that date. '}
                  Medical registration requires an NPI number, Government requires a
                  government email address, and Student requires a .edu email address —
                  all verified at registration. The Day 2 Only pass covers Friday,
                  September 18 only. Registration is non-refundable but transferable.
                  Group rates available for 10+ from one organization — contact us at
                  <a href="mailto:conference@pepmed.org"> conference@pepmed.org</a>.
                </p>
              </div>
            </div>

            <div className="rp-main__right">
              <Elements stripe={stripePromise} options={elementsOptions}>
                <RegisterForm ticket={selected} discount={discount} onDiscountChange={setDiscount} initialCode={urlCode} />
              </Elements>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
