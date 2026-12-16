'use client'

import { useEffect, useState } from 'react'
import './NextCongress.css'

// Replaced the Register block once PepMed 2026 was over (Sep 2026). The hero,
// the navbar and the footer all point here (#notify), and so do the old
// /register, /store, /exhibit, /lounge and /invite addresses via the
// redirects in next.config.mjs.
export default function NextCongress() {
  const [form, setForm] = useState({ name: '', email: '', website: '' })
  const [status, setStatus] = useState('idle') // idle | sending | done
  const [error, setError] = useState('')

  // Arriving on /#notify (the nav from another page, or an old /register
  // link redirected here), the browser's own jump to the anchor fires before
  // this 29,000px page has finished laying out and stops short, often still in
  // the hero. Jump again once it has settled.
  useEffect(() => {
    if (window.location.hash !== '#notify') return undefined
    const timer = setTimeout(() => {
      document.getElementById('notify')?.scrollIntoView({ behavior: 'instant', block: 'start' })
    }, 150)
    return () => clearTimeout(timer)
  }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.name.trim() || !form.email.trim()) {
      setError('Please enter your name and email.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    setStatus('sending')
    try {
      // DEAD. /api/notify now requires an `audience`, which this form does not
      // ask for and will not: it belongs to the first conference's home page,
      // which redirects to /coming-soon. The sign-up that works is the one on
      // the poster and the one at the foot of that page. This component goes
      // when the old home page does.
      const res = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error || 'Something went wrong. Please try again.')
        setStatus('idle')
        return
      }
      setStatus('done')
    } catch {
      setError('Something went wrong. Please try again.')
      setStatus('idle')
    }
  }

  return (
    <section className="nc" id="notify" aria-labelledby="nc-title">
      <div className="nc__inner">
        <div className="nc__content">
          <div className="nc__left">
            <h2 className="nc__title" id="nc-title">STAY TUNED</h2>
          </div>

          <div className="nc__right">
            <div className="nc__info">
              <p className="nc__lead">
                Thank you to everyone who joined us in Washington for PepMed 2026.
              </p>
              <p className="nc__text">
                Details for the next PepMed Congress will be announced soon. Leave your name and
                email and you will be among the first to hear the date, the city, and when
                registration opens.
              </p>

              {status === 'done' ? (
                <p className="nc__done" role="status">
                  You&apos;re on the list. We&apos;ll email you as soon as the next PepMed
                  Congress is announced.
                </p>
              ) : (
                <form className="nc__form" onSubmit={handleSubmit} noValidate>
                  <div className="nc__row">
                    <div className="nc__field">
                      <label className="nc__label" htmlFor="nc-name">Name</label>
                      <input
                        id="nc-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        maxLength={200}
                        className="nc__input"
                        value={form.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="nc__field">
                      <label className="nc__label" htmlFor="nc-email">Email</label>
                      <input
                        id="nc-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        maxLength={320}
                        className="nc__input"
                        value={form.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  {/* Honeypot: hidden from people and assistive tech, filled only by bots. */}
                  <div className="nc__trap" aria-hidden="true">
                    <label htmlFor="nc-website">Website</label>
                    <input
                      id="nc-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={handleChange}
                    />
                  </div>

                  {error && <p className="nc__error" role="alert">{error}</p>}

                  <button type="submit" className="nc__submit" disabled={status === 'sending'}>
                    {status === 'sending' ? 'Sending...' : 'Notify Me'}
                  </button>

                  <p className="nc__fine">
                    We will only email you about the next PepMed Congress. You can unsubscribe at
                    any time.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
