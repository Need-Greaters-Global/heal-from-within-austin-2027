'use client'

import { useState } from 'react'
import Footer from '@/components/Footer/Footer'
import Navbar from '@/components/Navbar/Navbar'
import './sponsors.css'

const TIERS = [
  {
    name: 'Gold',
    price: '$15,000',
    highlight: false,
    benefits: [
      'Panel or session sponsorship',
      'Standard exhibit booth (8×8)',
      'Half-page program advertisement',
      '6 complimentary registrations',
      'Logo on website and event signage',
      'VIP reception access for 2 guests',
      'Social media feature (1 post)',
      'Logo on conference lanyard or badge',
    ],
  },
  {
    name: 'Platinum',
    price: '$25,000',
    highlight: true,
    benefits: [
      'Keynote introduction (Day 1 or Day 2)',
      'Premium exhibit booth (10×10)',
      'Full-page program advertisement',
      '10 complimentary registrations',
      'Logo on all printed and digital materials',
      'VIP reception access for 4 guests',
      'Dedicated email blast to all registrants',
      'Social media feature (3 posts)',
      'Priority logo placement on website',
      'On-stage acknowledgment at opening and closing',
    ],
  },
  {
    name: 'Silver',
    price: '$7,500',
    highlight: false,
    benefits: [
      'Session sponsorship',
      'Tabletop exhibit display',
      'Quarter-page program advertisement',
      '3 complimentary registrations',
      'Logo on website',
      'Logo on event signage',
    ],
  },
]

const AUDIENCE = [
  { segment: 'Physicians (MDs/DOs)', percentage: '30–40%', detail: 'Functional, regenerative, endocrinology, sports, anti-aging' },
  { segment: 'Pharmacists', percentage: '15–20%', detail: 'Compounding and clinical pharmacists' },
  { segment: 'Manufacturers', percentage: '10–15%', detail: 'Peptide manufacturers, compounding facilities' },
  { segment: 'Researchers', percentage: '10–15%', detail: 'University researchers, clinical trial investigators' },
  { segment: 'Legislators / Policy', percentage: '5–10%', detail: 'Congressional staff, FDA, regulatory affairs' },
  { segment: 'Industry / Other', percentage: '10–15%', detail: 'Biotech, medical devices, consultants' },
]

export default function SponsorsPage() {
  const [selectedTier, setSelectedTier] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const form = e.target
    const companyName = form.companyName.value.trim()
    const contactName = form.contactName.value.trim()
    const email = form.email.value.trim()
    const phone = form.phone.value.trim()
    const message = form.message.value.trim()

    if (!companyName || !contactName || !email || !selectedTier) {
      setError('Please fill in all required fields and select a tier.')
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch('/api/sponsors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyName, contactName, email, phone, tier: selectedTier, message }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Something went wrong.')
        setSubmitting(false)
        return
      }

      setSubmitted(true)
      setSubmitting(false)
    } catch (err) {
      setError('Something went wrong. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <>
      <Navbar dark={false} />
      <div className="sp-hero">
        <div className="sp-hero__inner">
          <h1 className="sp-hero__title">SPONSORSHIP</h1>
          <p className="sp-hero__subtitle">
            Put your brand at the center of peptide medicine.
            300+ physicians, pharmacists, researchers, and legislators — one event.
          </p>
        </div>
      </div>

      <section className="sp-tiers">
        <div className="sp-tiers__inner">
          <div className="sp-tiers__grid">
            {TIERS.map(({ name, price, highlight, benefits }, i) => (
              <div key={i} className={`sp-tier ${highlight ? 'sp-tier--highlight' : ''}`}>
                <div className="sp-tier__head">
                  <span className="sp-tier__name">{name}</span>
                  <span className="sp-tier__price">{price}</span>
                </div>
                <ul className="sp-tier__list">
                  {benefits.map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
                <button
                  className={`sp-tier__cta ${selectedTier === name ? 'sp-tier__cta--selected' : ''}`}
                  onClick={() => {
                    setSelectedTier(name)
                    document.getElementById('sponsor-form')?.scrollIntoView({ behavior: 'smooth' })
                  }}
                >
                  {selectedTier === name ? 'Selected' : 'Select'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sp-audience">
        <div className="sp-audience__inner">
          <div className="sp-audience__header">
            <span className="sp-audience__label">Who You'll Reach</span>
            <h2 className="sp-audience__title">AUDIENCE</h2>
          </div>
          <div className="sp-audience__grid">
            {AUDIENCE.map(({ segment, percentage, detail }, i) => (
              <div key={i} className="sp-audience__card">
                <span className="sp-audience__pct">{percentage}</span>
                <h3 className="sp-audience__segment">{segment}</h3>
                <p className="sp-audience__detail">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sp-apply" id="sponsor-form">
        <div className="sp-apply__inner">
          <div className="sp-apply__content">
            <div className="sp-apply__left">
              <h2 className="sp-apply__title">APPLY</h2>
              <p className="sp-apply__text">
                Custom packages also available. Tell us about your brand and goals —
                we'll build something that works.
              </p>
              {selectedTier && (
                <div className="sp-apply__selected">
                  <span className="sp-apply__selected-label">Selected Package</span>
                  <span className="sp-apply__selected-tier">{selectedTier}</span>
                </div>
              )}
            </div>

            <div className="sp-apply__right">
              {submitted ? (
                <div className="sp-apply__success">
                  <svg viewBox="0 0 50 50" width="48" height="48">
                    <circle cx="25" cy="25" r="22" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
                    <path d="M15 26l7 7 13-14" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <h3 className="sp-apply__success-title">INQUIRY RECEIVED</h3>
                  <p className="sp-apply__success-text">
                    Thank you for your interest. We'll be in touch within 2 business days.
                  </p>
                </div>
              ) : (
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
                      <label className="sp-form__label">Email *</label>
                      <input type="email" name="email" className="sp-form__input" />
                    </div>
                    <div className="sp-form__field">
                      <label className="sp-form__label">Phone</label>
                      <input type="tel" name="phone" className="sp-form__input" />
                    </div>
                  </div>

                  <div className="sp-form__field">
                    <label className="sp-form__label">Preferred Tier *</label>
                    <div className="sp-form__tiers">
                      {['Platinum', 'Gold', 'Silver'].map((t) => (
                        <button
                          key={t}
                          type="button"
                          className={`sp-form__tier-btn ${selectedTier === t ? 'sp-form__tier-btn--active' : ''}`}
                          onClick={() => setSelectedTier(t)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sp-form__field">
                    <label className="sp-form__label">Message</label>
                    <textarea name="message" className="sp-form__textarea" rows={3} />
                  </div>

                  {error && <div className="sp-form__error">{error}</div>}

                  <button type="submit" className="sp-form__submit" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Inquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
