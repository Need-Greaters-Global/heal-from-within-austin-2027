'use client'

import { useState } from 'react'
import { CONFERENCE } from './conference'

// The poster carries one button. Pressing it swaps the button for the two
// fields in the same spot, so the composition never grows a form it has to
// make room for.
//
// Posts to /api/notify, the endpoint that already writes waitlist_subscribers
// (see src/app/api/notify/route.js). `website` is that endpoint's honeypot: a
// field people never see and bots fill in.

const EMPTY = { name: '', email: '', website: '' }

export default function WaitlistForm() {
  const [fields, setFields] = useState(EMPTY)
  const [status, setStatus] = useState('closed') // closed | open | sending | done
  const [error, setError] = useState('')

  const change = (key) => (event) => {
    const { value } = event.target
    setFields((current) => ({ ...current, [key]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')

    const name = fields.name.trim()
    const email = fields.email.trim()

    if (!name || !email) {
      setError('Please enter your name and email.')
      return
    }

    setStatus('sending')

    try {
      const response = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, website: fields.website }),
      })

      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        setError(result.error || 'Something went wrong. Please try again.')
        setStatus('open')
        return
      }

      setFields(EMPTY)
      setStatus('done')
    } catch {
      setError('We could not reach the server. Please try again.')
      setStatus('open')
    }
  }

  if (status === 'done') {
    return (
      <p className="ch__done" role="status">
        {CONFERENCE.confirmation}
      </p>
    )
  }

  if (status === 'closed') {
    return (
      <button type="button" className="ch__cta" onClick={() => setStatus('open')}>
        {CONFERENCE.cta}
      </button>
    )
  }

  return (
    <form className="ch__form" onSubmit={submit} noValidate>
      <div className="ch__fields">
        <label className="ch__field">
          <span className="ch__sr">Your name</span>
          <input
            className="ch__input"
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Name"
            maxLength={200}
            value={fields.name}
            onChange={change('name')}
            required
          />
        </label>

        <label className="ch__field">
          <span className="ch__sr">Your email</span>
          <input
            className="ch__input"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Email"
            maxLength={320}
            value={fields.email}
            onChange={change('email')}
            required
          />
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
      </div>

      {error ? (
        <p className="ch__error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  )
}
