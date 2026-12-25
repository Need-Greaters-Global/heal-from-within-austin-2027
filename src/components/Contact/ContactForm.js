'use client'

import { useRef, useState } from 'react'

// Posts to /api/contact, which stores the message in contact_messages and
// emails the organizers. That endpoint is the first conference's and is left
// untouched: it already validates, rate limits per sender and per address, and
// drops the campaign that has been posting to it daily since October.
//
// It expects two things beyond the four fields, and both are what the spam
// guard in src/lib/spam-guard.js reads:
//
//   hp_field   a honeypot, hidden from people and from assistive technology
//   elapsedMs  the gap between this page becoming interactive and the submit.
//              Under 1.5 seconds is not a person who read a form and typed.
//              The clock starts on mount, not on the first keystroke: a
//              browser that autofills name and email may fire no change event,
//              and the sender would otherwise look instant.
//
// Unlike the first conference's version the message is required here. The
// announcement list is what somebody uses to register interest; a contact
// message with nothing in it reaches an inbox and asks the organizers to guess.

const IDLE = 'idle'
const SENDING = 'sending'
const DONE = 'done'

const EMPTY = { name: '', email: '', organization: '', message: '' }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// The defaults are the contact page's. The sponsorship page passes a topic, which
// the server turns into a label on the stored message (src/lib/contact-topics.js).
export default function ContactForm({
  topic,
  organizationLabel = 'Practice or organization',
  organizationRequired = false,
  submitLabel = 'Send message',
  doneTitle = 'Your message is with us',
  doneNote = 'Someone will read it and write back. If it is urgent, send it again in a day and say so.',
}) {
  const [fields, setFields] = useState(EMPTY)
  const [honeypot, setHoneypot] = useState('')
  const [status, setStatus] = useState(IDLE)
  const [error, setError] = useState('')
  const openedAt = useRef(Date.now())

  const change = (key) => (event) => {
    const { value } = event.target
    setFields((current) => ({ ...current, [key]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')

    const name = fields.name.trim()
    const email = fields.email.trim()
    const organization = fields.organization.trim()
    const message = fields.message.trim()

    if (!name || !email || !message) {
      setError('Please fill in your name, your email and your message.')
      return
    }
    if (organizationRequired && !organization) {
      setError('Please tell us which company or organization you are writing for.')
      return
    }
    if (!EMAIL.test(email)) {
      setError('Please enter a valid email address.')
      return
    }

    setStatus(SENDING)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          organization,
          message,
          topic,
          hp_field: honeypot,
          elapsedMs: Date.now() - openedAt.current,
        }),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        setError(result.error || 'Something went wrong. Please try again.')
        setStatus(IDLE)
        return
      }

      setFields(EMPTY)
      setStatus(DONE)
    } catch {
      setError('We could not reach the server. Please try again.')
      setStatus(IDLE)
    }
  }

  if (status === DONE) {
    return (
      <div className="cn__done" role="status">
        <p className="cn__donetitle">{doneTitle}</p>
        <p className="cn__note">{doneNote}</p>
      </div>
    )
  }

  return (
    <form className="cn__form" onSubmit={submit} noValidate>
      <div className="cn__row">
        <label className="cn__field">
          <span className="cn__label">Your name</span>
          <input
            className="cn__input"
            type="text"
            name="name"
            autoComplete="name"
            maxLength={200}
            value={fields.name}
            onChange={change('name')}
            required
          />
        </label>

        <label className="cn__field">
          <span className="cn__label">Your email</span>
          <input
            className="cn__input"
            type="email"
            name="email"
            autoComplete="email"
            maxLength={320}
            value={fields.email}
            onChange={change('email')}
            required
          />
        </label>
      </div>

      <label className="cn__field">
        <span className="cn__label">{organizationLabel}</span>
        <input
          className="cn__input"
          type="text"
          name="organization"
          autoComplete="organization"
          maxLength={300}
          value={fields.organization}
          onChange={change('organization')}
          required={organizationRequired}
        />
      </label>

      <label className="cn__field">
        <span className="cn__label">Your message</span>
        <textarea
          className="cn__input cn__textarea"
          name="message"
          rows={5}
          maxLength={5000}
          value={fields.message}
          onChange={change('message')}
          required
        />
      </label>

      {/* Honeypot. Off-screen, out of the tab order and hidden from assistive
          technology, so only something filling in every input it finds will
          touch it. */}
      <div className="cn__honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      {error ? (
        <p className="cn__error" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="cn__cta" disabled={status === SENDING}>
        {status === SENDING ? 'Sending' : submitLabel}
      </button>

      <p className="cn__fine">
        We use what you send to answer you. <a href="/privacy">Privacy Policy</a>
      </p>
    </form>
  )
}
