'use client'

import { useRef, useState } from 'react'
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import { formatPrice } from '@/lib/tickets'
import { trackPurchase } from '@/lib/analytics'
import { emailMatchesDomains, isValidNpiFormat, verificationFor } from '@/lib/verification'

const EMPTY = { firstName: '', lastName: '', email: '', organization: '', role: '', npi: '' }
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAILBOX = CONFERENCE.contact.email

const postJson = (url, body) =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

// The first thing wrong with what was typed, or ''. /api/checkout checks all of
// it again; this only saves the visitor a round trip.
function problemWith(fields, rule) {
  if (!fields.firstName || !fields.lastName || !fields.email) {
    return 'Please fill in your name and your email.'
  }
  if (!EMAIL.test(fields.email)) return 'Please enter a valid email address.'
  if (!fields.role) return `${CONFERENCE.audienceLabel} Please choose one.`
  if (rule?.kind === 'npi' && !isValidNpiFormat(fields.npi)) return 'Please enter your 10-digit NPI number.'
  if (
    rule?.kind === 'email-domain' &&
    !rule.allowManualReview &&
    !emailMatchesDomains(fields.email, rule.domains)
  ) {
    return `This ticket needs a ${rule.domains.join(' or ')} email address. If you qualify without one, write to ${MAILBOX}.`
  }
  return ''
}

function Field({ label, help, ...input }) {
  return (
    <label className="cn__field">
      <span className="cn__label">{label}</span>
      <input className="cn__input" {...input} />
      {help ? <span className="cn__fine">{help}</span> : null}
    </label>
  )
}

export default function RegisterForm({ ticket, onDone }) {
  const stripe = useStripe()
  const elements = useElements()
  const [fields, setFields] = useState(EMPTY)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState('')
  // Once the card may have been charged, a lost connection must not read as
  // "try again".
  const charged = useRef(false)

  const rule = verificationFor(ticket.id)
  const bind = (name) => ({
    name,
    value: fields[name],
    onChange: ({ target }) => setFields((current) => ({ ...current, [name]: target.value })),
  })

  // Resolves to an error message, or to '' when the ticket is paid for.
  async function pay(person) {
    // The card is checked before anything is written, so a mistyped number
    // leaves no half-made registration behind.
    const { error: cardError } = await elements.submit()
    if (cardError) return cardError.message

    const response = await postJson('/api/checkout', { ...person, ticketId: ticket.id })
    const order = await response.json().catch(() => ({}))
    if (!response.ok || !order.clientSecret) {
      return order.error || 'Something went wrong. Please try again.'
    }

    charged.current = true
    const { error: payError, paymentIntent } = await stripe.confirmPayment({
      elements,
      clientSecret: order.clientSecret,
      redirect: 'if_required',
    })
    if (payError) {
      charged.current = false
      return payError.message
    }
    if (paymentIntent.status !== 'succeeded') {
      return `Your payment is still being processed. Please do not pay again. Watch for a confirmation email, or write to ${MAILBOX}.`
    }

    // Only brings the confirmation email forward. If it fails, Stripe's own
    // notification to the server sends it.
    await postJson('/api/registration-confirm', { paymentIntentId: paymentIntent.id }).catch(() => null)
    trackPurchase({
      registrationId: order.registrationId,
      amountCents: ticket.price,
      ticketId: ticket.id,
      ticketLabel: ticket.label,
    })
    return ''
  }

  async function submit(event) {
    event.preventDefault()
    if (!stripe || !elements || paying) return

    const person = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]))
    const problem = problemWith(person, rule)
    setError(problem)
    if (problem) return

    setPaying(true)
    try {
      const failure = await pay(person)
      if (!failure) return onDone()
      setError(failure)
    } catch (err) {
      console.error('Registration failed:', err)
      setError(
        charged.current
          ? `We lost the connection while finishing your registration, and your card may already have been charged. Please check your email before paying again, or write to ${MAILBOX}.`
          : 'We could not reach the server. Please check your connection and try again.'
      )
    }
    setPaying(false)
  }

  return (
    <form className="cn__form" onSubmit={submit} noValidate>
      <div className="cn__row">
        <Field label="First name" type="text" autoComplete="given-name" maxLength={100} required {...bind('firstName')} />
        <Field label="Last name" type="text" autoComplete="family-name" maxLength={100} required {...bind('lastName')} />
      </div>
      <Field
        label="Email"
        type="email"
        autoComplete="email"
        maxLength={320}
        required
        help={rule?.kind === 'email-domain' ? rule.help : null}
        {...bind('email')}
      />
      {rule?.kind === 'npi' ? (
        <Field label="NPI number" type="text" inputMode="numeric" maxLength={10} required help={rule.help} {...bind('npi')} />
      ) : null}
      <Field label="Organization (optional)" type="text" autoComplete="organization" maxLength={300} {...bind('organization')} />

      <label className="cn__field">
        <span className="cn__label">{CONFERENCE.audienceLabel}</span>
        <select className="cn__input rg__select" required {...bind('role')}>
          <option value="" disabled>
            {CONFERENCE.audiencePlaceholder}
          </option>
          {CONFERENCE.audiences.map((a) => (
            <option key={a.id} value={a.id}>
              {a.label}
            </option>
          ))}
        </select>
      </label>

      <PaymentElement />

      <p className="rg__total">
        <span>{ticket.label}</span>
        <span>{formatPrice(ticket.price, true)}</span>
      </p>

      {error ? (
        <p className="cn__error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="cn__cta" disabled={paying || !stripe}>
        {paying ? 'Processing' : `Pay ${formatPrice(ticket.price, true)}`}
      </button>

      <p className="cn__fine">
        By registering you agree to the <a href="/terms">Terms</a> and the <a href="/privacy">Privacy Policy</a>.
      </p>
    </form>
  )
}
