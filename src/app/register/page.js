'use client'

import { useState, useRef, useEffect } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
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

const INCLUDES = [
  'Full 2-day conference access (September 17–18)',
  'All keynotes, panels, and sessions',
  'Workshop participation (6 workshops across 2 days)',
  'Lunch and refreshments both days',
  'Conference materials, badge, and program',
  'Full access to exhibit hall',
  'Post-event session recordings',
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

function RegisterForm({ paymentIntentId }) {
  const stripe = useStripe()
  const elements = useElements()
  const [role, setRole] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const dropdownRef = useRef(null)
  const formRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!stripe || !elements) return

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

    setSubmitting(true)

    const regRes = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName, lastName, email, organization, role, paymentIntentId }),
    })
    const regData = await regRes.json()

    if (!regRes.ok) {
      setError(regData.error || 'Something went wrong.')
      setSubmitting(false)
      return
    }

    const { error: payError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    })

    if (payError) {
      setError(payError.message)
      setSubmitting(false)
      return
    }

    if (paymentIntent.status === 'succeeded') {
      await fetch('/api/registration-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentIntentId: paymentIntent.id }),
      })
      setSuccess(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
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
          Thank you for registering for the American Academy of Peptide Medicine Congress 2026.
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
          <label className="rp-form__label">Email *</label>
          <input type="email" name="email" className="rp-form__input" />
        </div>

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

        <div className="rp-form__total">
          <span className="rp-form__total-label">Total</span>
          <span className="rp-form__total-price">$499.00</span>
        </div>

        <div className="rp-form__payment">
          <PaymentElement />
        </div>

        {error && <div className="rp-form__error">{error}</div>}

        <button type="submit" className="rp-form__submit" disabled={submitting || !stripe}>
          {submitting ? 'Processing...' : 'Pay $499.00'}
        </button>
      </form>
    </div>
  )
}

export default function RegisterPage() {
  const [clientSecret, setClientSecret] = useState(null)
  const [piId, setPiId] = useState(null)

  useEffect(() => {
    fetch('/api/create-payment-intent', { method: 'POST' })
      .then((res) => res.json())
      .then((data) => {
        setClientSecret(data.clientSecret)
        setPiId(data.clientSecret.split('_secret_')[0])
      })
  }, [])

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
              <div className="rp-main__pricing">
                <span className="rp-main__label">General Admission</span>
                <div className="rp-main__price-row">
                  <span className="rp-main__price">$499</span>
                  <span className="rp-main__per">per attendee</span>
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
                  Limited to 300 attendees. Registration is non-refundable but transferable.
                  Group discounts available for 5+ registrations — contact us at
                  <a href="mailto:conference@pepmed.org"> conference@pepmed.org</a>.
                </p>
              </div>
            </div>

            <div className="rp-main__right">
              {clientSecret ? (
                <Elements stripe={stripePromise} options={{ clientSecret, appearance: STRIPE_APPEARANCE }}>
                  <RegisterForm paymentIntentId={piId} />
                </Elements>
              ) : (
                <div className="rp-main__form-card">
                  <div className="rp-skeleton">
                    <div className="rp-skeleton__line rp-skeleton__line--title" />
                    <div className="rp-skeleton__row">
                      <div className="rp-skeleton__line" />
                      <div className="rp-skeleton__line" />
                    </div>
                    <div className="rp-skeleton__line" />
                    <div className="rp-skeleton__line" />
                    <div className="rp-skeleton__line" />
                    <div className="rp-skeleton__line rp-skeleton__line--btn" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
