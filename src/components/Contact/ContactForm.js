'use client'

import { useRef, useState } from 'react'
import { firstProblem } from '@/lib/form-errors'
import { useFormFocus } from '@/components/PageShell/use-form-focus'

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

const RULES = [
  { field: 'name', message: 'Please enter your name.' },
  {
    field: 'email',
    message: 'Please enter your email.',
    format: 'email',
    invalid: 'Please enter a valid email address.',
  },
  { field: 'message', message: 'Please write your message.' },
]

const ORGANIZATION_RULE = {
  field: 'organization',
  message: 'Please tell us which company or organization you are writing for.',
}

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
  const { formRef, doneRef, problem, setProblem, marks, errorId } = useFormFocus(status === DONE)
  const openedAt = useRef(Date.now())

  const change = (key) => (event) => {
    const { value } = event.target
    setFields((current) => ({ ...current, [key]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setProblem(null)

    const name = fields.name.trim()
    const email = fields.email.trim()
    const organization = fields.organization.trim()
    const message = fields.message.trim()

    // In the order the fields stand on the page.
    const rules = organizationRequired
      ? [...RULES.slice(0, 2), ORGANIZATION_RULE, ...RULES.slice(2)]
      : RULES
    const found = firstProblem(fields, rules)
    if (found) {
      setProblem(found)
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
        setProblem({ message: result.error || 'Something went wrong. Please try again.' })
        setStatus(IDLE)
        return
      }

      setFields(EMPTY)
      setStatus(DONE)
    } catch {
      setProblem({ message: 'We could not reach the server. Please try again.' })
      setStatus(IDLE)
    }
  }

  if (status === DONE) {
    return (
      <div className="cn__done" ref={doneRef} tabIndex={-1}>
        <p className="cn__donetitle">{doneTitle}</p>
        <p className="cn__note">{doneNote}</p>
      </div>
    )
  }

  return (
    <form className="cn__form" ref={formRef} onSubmit={submit} noValidate>
      <div className="cn__row">
        <label className="cn__field">
          <span className="cn__label">Your name</span>
          <input
            className="cn__input"
            type="text"
            name="name"
            {...marks('name')}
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
            {...marks('email')}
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
          {...marks('organization')}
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
          {...marks('message')}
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

      {problem ? (
        <p className="cn__error" id={errorId} role="alert">
          {problem.message}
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
