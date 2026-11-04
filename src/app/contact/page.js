'use client'

import { useRef, useState } from 'react'
import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import './contact.css'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    message: '',
  })
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Two bot guards, neither of which a real sender ever notices.
  //
  // `hpField` is a honeypot: positioned off-screen and hidden from assistive
  // technology, so only something filling in every input it can find will
  // touch it. `startedAt` is when this page became interactive, and the gap to
  // submit goes up with the request; a request sent straight at the API, with
  // no page behind it, carries no plausible gap.
  //
  // The clock starts on mount rather than on the first keystroke on purpose: a
  // browser that autofills name and email may not fire React's change event,
  // and a visitor who never "typed" would otherwise look instant.
  const [hpField, setHpField] = useState('')
  const startedAt = useRef(Date.now())

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!formData.name || !formData.email) {
      setError('Please fill in all required fields.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address.')
      return
    }

    setIsSubmitting(true)

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          hp_field: hpField,
          elapsedMs: Date.now() - startedAt.current,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Something went wrong.')
        setIsSubmitting(false)
        return
      }

      setIsSubmitting(false)
      setIsSubmitted(true)
    } catch (err) {
      setError('Something went wrong. Please try again.')
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <>
        <Navbar dark={false} />
        <div className="ct-success">
          <div className="ct-success__icon">
            <svg viewBox="0 0 50 50" width="64" height="64">
              <circle cx="25" cy="25" r="22" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
              <path d="M15 26l7 7 13-14" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="ct-success__title">MESSAGE SENT.</h1>
          <p className="ct-success__text">
            Thank you for reaching out. We typically respond within one business day.
          </p>
          <a href="/" className="ct-success__link">Back to home</a>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar dark={false} />

      <div className="ct-hero">
        <div className="ct-hero__inner">
          <h1 className="ct-hero__title">
            LET'S TALK ABOUT YOUR VISION FOR PEPTIDE MEDICINE.
          </h1>
        </div>
      </div>

      <section className="ct-main">
        <div className="ct-main__inner">

          <div className="ct-main__left">
            <p className="ct-main__tagline">WE'D LOVE TO HEAR FROM YOU.</p>
            <div className="ct-main__info">
              <div className="ct-main__info-item">
                <span className="ct-main__info-label">General Inquiries</span>
                <a href="mailto:conference@pepmed.org" className="ct-main__info-value">conference@pepmed.org</a>
              </div>
              <div className="ct-main__info-item">
                <span className="ct-main__info-label">Event</span>
                <span className="ct-main__info-value">September 17–18, 2026</span>
              </div>
              <div className="ct-main__info-item">
                <span className="ct-main__info-label">Location</span>
                <span className="ct-main__info-value">Washington, DC</span>
              </div>
            </div>
          </div>

          <div className="ct-main__right">
            <form className="ct-form" onSubmit={handleSubmit}>
              <div className="ct-form__row">
                <div className="ct-form__field">
                  <label className="ct-form__label" htmlFor="name">Your name *</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    className="ct-form__input"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
                <div className="ct-form__field">
                  <label className="ct-form__label" htmlFor="email">Your email *</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className="ct-form__input"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="ct-form__field">
                <label className="ct-form__label" htmlFor="organization">Organization (optional)</label>
                <input
                  id="organization"
                  name="organization"
                  type="text"
                  className="ct-form__input"
                  value={formData.organization}
                  onChange={handleChange}
                />
              </div>

              <div className="ct-form__field">
                <label className="ct-form__label" htmlFor="message">Your message (optional)</label>
                <textarea
                  id="message"
                  name="message"
                  className="ct-form__textarea"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                />
              </div>

              {/* Honeypot. Hidden from people and from screen readers, and
                  left out of the tab order, so anything that fills it in is
                  not a visitor. */}
              <div className="ct-form__hp" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={hpField}
                  onChange={(e) => setHpField(e.target.value)}
                />
              </div>

              {error && (
                <div className="ct-form__error">{error}</div>
              )}

              <button
                type="submit"
                className="ct-form__submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>

        </div>
      </section>

      <Footer />
    </>
  )
}
