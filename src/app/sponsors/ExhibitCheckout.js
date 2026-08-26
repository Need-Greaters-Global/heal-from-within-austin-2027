'use client'

import { useState, useRef } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { EXHIBIT_SPONSORSHIP_AMOUNT, formatPrice } from '@/lib/tickets'

// Exhibit Sponsorship — the one tier bought directly on the site (Sara,
// Aug 25 2026): $3,500, two attendee passes included, names collected in the
// same flow. Payment wiring mirrors the register page: deferred intent, one
// /api/sponsors/exhibit call at the moment of payment.

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)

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

function AttendeeFields({ index }) {
  return (
    <fieldset className="sp-exhibit__attendee">
      <legend className="sp-exhibit__attendee-label">Attendee {index + 1}</legend>
      <div className="sp-form__row">
        <div className="sp-form__field">
          <label className="sp-form__label">First Name *</label>
          <input type="text" name={`a${index}First`} className="sp-form__input" />
        </div>
        <div className="sp-form__field">
          <label className="sp-form__label">Last Name *</label>
          <input type="text" name={`a${index}Last`} className="sp-form__input" />
        </div>
      </div>
      <div className="sp-form__field">
        <label className="sp-form__label">Email *</label>
        <input type="email" name={`a${index}Email`} className="sp-form__input" />
      </div>
    </fieldset>
  )
}

function ExhibitForm() {
  const stripe = useStripe()
  const elements = useElements()
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const chargeAttempted = useRef(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const form = e.target
    const payload = {
      companyName: form.companyName.value.trim(),
      contactName: form.contactName.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      attendees: [0, 1].map((i) => ({
        firstName: form[`a${i}First`].value.trim(),
        lastName: form[`a${i}Last`].value.trim(),
        email: form[`a${i}Email`].value.trim(),
      })),
    }

    if (!payload.companyName || !payload.contactName || !payload.email) {
      setError('Please fill in the company and contact fields.')
      return
    }
    if (payload.attendees.some((a) => !a.firstName || !a.lastName || !a.email)) {
      setError('Please provide first name, last name and email for both attendees.')
      return
    }

    setSubmitting(true)

    try {
      await runSubmission(payload)
    } catch (err) {
      console.error('exhibit submit failed:', err)
      setError(
        chargeAttempted.current
          ? 'We lost the connection while finishing your purchase. Your card may already have been charged — ' +
            'please check your email for a confirmation before paying again, or contact conference@pepmed.org.'
          : "We couldn't reach the server. Please check your connection and try again."
      )
      setSubmitting(false)
    }
  }

  async function runSubmission(payload) {
    // Card details validate before anything is written, so a fumbled card
    // costs nothing — same order of operations as the ticket checkout.
    const { error: submitError } = await elements.submit()
    if (submitError) {
      setError(submitError.message)
      setSubmitting(false)
      return
    }

    const res = await fetch('/api/sponsors/exhibit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = await res.json().catch(() => ({}))

    if (!res.ok || !data.clientSecret) {
      setError(data.error || 'Something went wrong.')
      setSubmitting(false)
      return
    }

    chargeAttempted.current = true

    const { error: payError, paymentIntent } = await stripe.confirmPayment({
      elements,
      clientSecret: data.clientSecret,
      redirect: 'if_required',
    })

    if (payError) {
      setError(payError.message)
      setSubmitting(false)
      return
    }

    if (paymentIntent.status === 'succeeded') {
      // Nudges the confirmations out early; the Stripe webhook is the backstop.
      await fetch('/api/sponsors/exhibit/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentIntentId: paymentIntent.id }),
      }).catch((err) => console.error('exhibit confirm ping failed (webhook will cover it):', err))

      setSuccess(true)
      return
    }

    setError(
      'Your payment is still being processed. Please do not pay again — ' +
      'watch for a confirmation email, or contact conference@pepmed.org.'
    )
    setSubmitting(false)
  }

  if (success) {
    return (
      <div className="sp-apply__success">
        <svg viewBox="0 0 50 50" width="48" height="48">
          <circle cx="25" cy="25" r="22" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
          <path d="M15 26l7 7 13-14" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h3 className="sp-apply__success-title">SPONSORSHIP CONFIRMED</h3>
        <p className="sp-apply__success-text">
          Thank you — your Exhibit Sponsorship is confirmed and both attendees are registered.
          Confirmation emails are on the way, and our team will reach out about exhibit logistics.
        </p>
      </div>
    )
  }

  return (
    <form className="sp-form" onSubmit={handleSubmit}>
      <div className="sp-form__row">
        <div className="sp-form__field">
          <label className="sp-form__label">Company Name *</label>
          <input type="text" name="companyName" className="sp-form__input" />
        </div>
        <div className="sp-form__field">
          <label className="sp-form__label">Contact Name *</label>
          <input type="text" name="contactName" className="sp-form__input" />
        </div>
      </div>

      <div className="sp-form__row">
        <div className="sp-form__field">
          <label className="sp-form__label">Billing Email *</label>
          <input type="email" name="email" className="sp-form__input" />
        </div>
        <div className="sp-form__field">
          <label className="sp-form__label">Phone</label>
          <input type="tel" name="phone" className="sp-form__input" />
        </div>
      </div>

      <AttendeeFields index={0} />
      <AttendeeFields index={1} />

      <div className="sp-exhibit__payment">
        <PaymentElement />
      </div>

      {error && <div className="sp-form__error">{error}</div>}

      <button type="submit" className="sp-form__submit" disabled={submitting || !stripe}>
        {submitting ? 'Processing...' : `Pay ${formatPrice(EXHIBIT_SPONSORSHIP_AMOUNT)}`}
      </button>
    </form>
  )
}

export default function ExhibitCheckout() {
  const elementsOptions = {
    mode: 'payment',
    amount: EXHIBIT_SPONSORSHIP_AMOUNT,
    currency: 'usd',
    paymentMethodTypes: ['card'],
    appearance: STRIPE_APPEARANCE,
  }

  return (
    <section className="sp-exhibit" id="exhibit">
      <div className="sp-exhibit__inner">
        <div className="sp-exhibit__content">
          <div className="sp-exhibit__left">
            <span className="sp-exhibit__label">Available Now</span>
            <h2 className="sp-exhibit__title">EXHIBIT SPONSORSHIP</h2>
            <span className="sp-exhibit__price">{formatPrice(EXHIBIT_SPONSORSHIP_AMOUNT)}</span>
            <ul className="sp-exhibit__benefits">
              <li>Exhibit space at the conference</li>
              <li>2 attendee passes — both days, all sessions</li>
            </ul>
            <p className="sp-exhibit__note">
              Purchase directly online. Both attendee passes are registered as part
              of checkout, and our team will follow up on exhibit logistics.
            </p>
          </div>
          <div className="sp-exhibit__right">
            <Elements stripe={stripePromise} options={elementsOptions}>
              <ExhibitForm />
            </Elements>
          </div>
        </div>
      </div>
    </section>
  )
}
