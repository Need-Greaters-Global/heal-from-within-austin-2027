'use client'

import { useEffect, useState } from 'react'
import { CONFERENCE } from './conference'
import { firstProblem } from '@/lib/form-errors'
import { useFormFocus } from '@/components/PageShell/use-form-focus'

// The poster carries one button. Pressing it swaps the button for the two
// fields in the same spot, so the composition never grows a form it has to
// make room for.
//
// Posts to /api/notify, the endpoint that already writes waitlist_subscribers
// (see src/app/api/notify/route.js). `website` is that endpoint's honeypot: a
// field people never see and bots fill in.

const EMPTY = { name: '', email: '', audience: '', website: '' }

const RULES = [
  { field: 'name', message: 'Please enter your name.' },
  {
    field: 'email',
    message: 'Please enter your email.',
    format: 'email',
    invalid: 'Please enter a valid email address.',
  },
  { field: 'audience', message: `${CONFERENCE.audienceLabel} Please choose one.` },
]

export default function WaitlistForm() {
  const [fields, setFields] = useState(EMPTY)
  const [status, setStatus] = useState('closed') // closed | open | sending | done
  const { formRef, doneRef, problem, setProblem, marks, errorId } = useFormFocus(status === 'done')
  const closed = status === 'closed'

  // The form takes the button's place, so the keyboard goes with it.
  useEffect(() => {
    if (!closed) formRef.current?.elements.namedItem('name')?.focus()
  }, [closed, formRef])

  const change = (key) => (event) => {
    const { value } = event.target
    setFields((current) => ({ ...current, [key]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setProblem(null)

    const name = fields.name.trim()
    const email = fields.email.trim()

    const found = firstProblem(fields, RULES)
    if (found) {
      setProblem(found)
      return
    }

    setStatus('sending')

    try {
      const response = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          audience: fields.audience,
          website: fields.website,
        }),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        setProblem({ message: result.error || 'Something went wrong. Please try again.' })
        setStatus('open')
        return
      }

      setFields(EMPTY)
      setStatus('done')
    } catch {
      setProblem({ message: 'We could not reach the server. Please try again.' })
      setStatus('open')
    }
  }

  if (status === 'done') {
    return (
      <p className="ch__done" ref={doneRef} tabIndex={-1}>
        {CONFERENCE.confirmation}
      </p>
    )
  }

  if (closed) {
    return (
      <button type="button" className="ch__cta" onClick={() => setStatus('open')}>
        {CONFERENCE.cta}
      </button>
    )
  }

  return (
    <form className="ch__form" ref={formRef} onSubmit={submit} noValidate>
      <div className="ch__fields">
        <label className="ch__field">
          <span className="ch__label">Your name</span>
          <input
            className="ch__input"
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

        <label className="ch__field">
          <span className="ch__label">Your email</span>
          <input
            className="ch__input"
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

        {/* The menu is as wide as the row on its own line: the option labels
            run long and a third of a row truncates them to nothing useful. */}
        <label className="ch__field ch__field--wide">
          <span className="ch__label">{CONFERENCE.audienceLabel}</span>
          <select
            className="ch__input ch__select"
            name="audience"
            {...marks('audience')}
            value={fields.audience}
            onChange={change('audience')}
            required
          >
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

        {/* Honeypot. Hidden from people, left for bots. */}
        <input
          className="ch__honeypot"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={fields.website}
          onChange={change('website')}
        />

        <button type="submit" className="ch__cta" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending' : 'Sign up'}
        </button>

        <a className="ch__privacy" href="/privacy">
          Privacy Policy
        </a>
      </div>

      {problem ? (
        <p className="ch__error" id={errorId} role="alert">
          {problem.message}
        </p>
      ) : null}
    </form>
  )
}
