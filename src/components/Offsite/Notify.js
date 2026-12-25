'use client'

import { useState } from 'react'
import './Notify.css'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import LegalLinks from '@/components/PageShell/LegalLinks'

// The sign-up at the foot of the page, built the way the first conference's
// coming-soon built it: a heading holding one side, the form the other, two
// labelled fields and one button, and the whole thing swapped for a
// confirmation once somebody is on the list.
//
// The poster at the top of the page has its own compact form. This is the one
// for anyone who has scrolled the whole way, so it is the version with room to
// explain itself.
//
// Posts to /api/notify, the endpoint that already writes waitlist_subscribers.
// `website` is that endpoint's honeypot: a field people never see and bots
// fill in.

const IDLE = 'idle'
const SENDING = 'sending'
const DONE = 'done'

const EMPTY = { name: '', email: '', audience: '', website: '' }

export default function Notify({ registrationOpen = false }) {
  const [fields, setFields] = useState(EMPTY)
  const [status, setStatus] = useState(IDLE)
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
    if (!fields.audience) {
      setError(`${CONFERENCE.audienceLabel} Please choose one.`)
      return
    }

    setStatus(SENDING)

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

  return (
    <section className="nt" id="notify">
      <div className="nt__inner">
        <h2 className="nt__title">
          Get
          <br />
          notified
        </h2>

        <div className="nt__right">
          {status === DONE ? (
            <div className="nt__done" role="status">
              <p className="nt__donelabel">You are on the list</p>
              <p className="nt__text">
                {registrationOpen
                  ? 'We will write as the programme is announced.'
                  : 'We will write when registration opens and as the programme is announced.'}
              </p>
            </div>
          ) : (
            <form className="nt__form" onSubmit={submit} noValidate>
              <p className="nt__text">
                {registrationOpen ? (
                  <>
                    Registration is open. <a href="/register">Register here</a>, or join the list to
                    hear as speakers and the agenda are confirmed.
                  </>
                ) : (
                  <>
                    Registration opens in February 2027. Join the list to hear first, and as speakers
                    and the agenda are confirmed.
                  </>
                )}
              </p>

              <div className="nt__fields">
                <label className="nt__field">
                  <span className="nt__label">Full name</span>
                  <input
                    type="text"
                    name="name"
                    value={fields.name}
                    onChange={change('name')}
                    placeholder="Your full name"
                    autoComplete="name"
                    maxLength={200}
                    required
                  />
                </label>

                <label className="nt__field">
                  <span className="nt__label">Email address</span>
                  <input
                    type="email"
                    name="email"
                    value={fields.email}
                    onChange={change('email')}
                    placeholder="name@email.com"
                    autoComplete="email"
                    maxLength={320}
                    required
                  />
                </label>

                {/* Its own row: the option labels are long enough that a
                    third of the grid would cut them off. */}
                <label className="nt__field nt__field--wide">
                  <span className="nt__label">{CONFERENCE.audienceLabel}</span>
                  <select
                    className="nt__select"
                    name="audience"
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
              </div>

              {/* Hidden from people, left for bots. */}
              <input
                className="nt__honeypot"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={fields.website}
                onChange={change('website')}
              />

              <button type="submit" className="nt__cta" disabled={status === SENDING}>
                {status === SENDING ? 'Joining' : 'Join the list'}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {error ? (
                <p className="nt__error" role="alert">
                  {error}
                </p>
              ) : null}

              <p className="nt__fine">
                We will only email you about Heal From Within. Unsubscribe at any time.{' '}
                <a href="/privacy">Privacy Policy</a>
              </p>
            </form>
          )}
        </div>
      </div>

      <footer className="nt__foot">
        <p className="nt__facts">{CONFERENCE.dateline}</p>
        <p className="nt__facts">{CONFERENCE.venue.join(', ')}</p>
        <LegalLinks className="nt__legal" linkClassName="nt__legallink" />
      </footer>
    </section>
  )
}
