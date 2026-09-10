'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  LOUNGE_DAYS, LOUNGE_SLOTS, LOUNGE_SERVICES, LOUNGE_ADDONS, SLOT_CAPACITY,
  getLoungeDay, getLoungeService, formatSlot,
} from '@/lib/lounge'
import { WAIVER_TITLE, WAIVER_PARAGRAPHS, validateWaiver } from '@/lib/lounge-waiver'

// The booking form: pick a day, a time with seats left, a service, then
// leave contact details. Availability is fetched live so a slot that filled
// while the page was open shows "Full" instead of failing on submit — and
// when it does fail on submit anyway (two people, one seat), the grid
// refreshes and the message says which time to re-pick.

const EMPTY = {
  day: LOUNGE_DAYS[0].id,
  slot: '',
  service: LOUNGE_SERVICES[0].id,
  addons: [],
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  organization: '',
  notes: '',
  waiverAccepted: false,
  waiverSignature: '',
}

export default function LoungeBooking() {
  const [form, setForm] = useState(EMPTY)
  const [availability, setAvailability] = useState(null)
  const [availabilityError, setAvailabilityError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)

  const loadAvailability = useCallback(async () => {
    try {
      const res = await fetch('/api/lounge/availability', { cache: 'no-store' })
      if (!res.ok) throw new Error()
      setAvailability(await res.json())
      setAvailabilityError('')
    } catch {
      setAvailabilityError('Could not load available times. Please refresh the page.')
    }
  }, [])

  useEffect(() => { loadAvailability() }, [loadAvailability])

  const capacity = availability?.capacity ?? SLOT_CAPACITY
  const remaining = (day, slot) => {
    const booked = availability?.booked?.[day]?.[slot]
    return booked == null ? null : Math.max(0, capacity - booked)
  }

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }))
  const onChange = (e) => set(e.target.name, e.target.value)

  const toggleAddon = (id) =>
    setForm((f) => ({
      ...f,
      addons: f.addons.includes(id) ? f.addons.filter((a) => a !== id) : [...f.addons, id],
    }))

  // Switching days clears the time — a slot id means nothing across days.
  const pickDay = (id) => setForm((f) => ({ ...f, day: id, slot: '' }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.slot) {
      setError('Please choose a time.')
      return
    }
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Please fill in your name, email and phone number.')
      return
    }
    const waiver = validateWaiver({
      accepted: form.waiverAccepted,
      signature: form.waiverSignature,
      firstName: form.firstName,
      lastName: form.lastName,
    })
    if (!waiver.ok) {
      setError(waiver.error)
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/lounge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.')
        if (data.code === 'full') {
          set('slot', '')
          loadAvailability()
        }
        return
      }
      setDone({ ...form })
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    const day = getLoungeDay(done.day)
    const service = getLoungeService(done.service)
    return (
      <section className="wl-success">
        <svg className="wl-success__icon" width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="32" r="31" stroke="#5B9EA5" strokeWidth="2" />
          <path d="M20 33l8 8 16-18" stroke="#5B9EA5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h2 className="wl-success__title">YOU&apos;RE BOOKED.</h2>
        <p className="wl-success__text">
          <strong>{service?.label}</strong> · {day?.date}, {formatSlot(done.slot)} ET
        </p>
        <p className="wl-success__text">
          A confirmation is on its way to {done.email}. Need to change it? Email{' '}
          <a href="mailto:conference@pepmed.org">conference@pepmed.org</a>.
        </p>
        <button
          type="button"
          className="wl-success__link"
          onClick={() => { setDone(null); setForm({ ...EMPTY, day: done.day }); loadAvailability() }}
        >
          Book another appointment
        </button>
      </section>
    )
  }

  return (
    <section className="wl-main">
      <form className="wl-form" onSubmit={handleSubmit} noValidate>

        <div className="wl-step">
          <h2 className="wl-step__title"><span>01</span> Choose a day</h2>
          <div className="wl-days">
            {LOUNGE_DAYS.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`wl-day ${form.day === d.id ? 'wl-day--active' : ''}`}
                onClick={() => pickDay(d.id)}
              >
                <span className="wl-day__label">{d.label}</span>
                <span className="wl-day__date">{d.date}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="wl-step">
          <h2 className="wl-step__title"><span>02</span> Choose a time</h2>
          <p className="wl-step__note">
            30-minute appointments, 8:30 AM to 5:00 PM Eastern. The lounge closes 1:00–1:30 PM.
          </p>
          {availabilityError && <p className="wl-form__error">{availabilityError}</p>}
          <div className="wl-slots" role="radiogroup" aria-label="Appointment time">
            {LOUNGE_SLOTS.map((slot) => {
              const left = remaining(form.day, slot)
              const full = left === 0
              const active = form.slot === slot
              return (
                <button
                  key={slot}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={full || left == null}
                  className={`wl-slot ${active ? 'wl-slot--active' : ''} ${full ? 'wl-slot--full' : ''}`}
                  onClick={() => set('slot', slot)}
                >
                  <span className="wl-slot__time">{formatSlot(slot)}</span>
                  <span className="wl-slot__left">
                    {left == null ? '…' : full ? 'Full' : `${left} left`}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="wl-step">
          <h2 className="wl-step__title"><span>03</span> Choose a service</h2>
          <div className="wl-services" role="radiogroup" aria-label="Service">
            {LOUNGE_SERVICES.map((s) => (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={form.service === s.id}
                className={`wl-service ${form.service === s.id ? 'wl-service--active' : ''}`}
                onClick={() => set('service', s.id)}
              >
                <span className="wl-service__label">{s.label}</span>
                <span className="wl-service__tagline">{s.tagline}</span>
                <span className="wl-service__desc">{s.description}</span>
              </button>
            ))}
          </div>

          <div className="wl-addons">
            <p className="wl-addons__title">Optional add-ons <span>paid on site, no charge now</span></p>
            {LOUNGE_ADDONS.map((a) => (
              <label key={a.id} className="wl-addon">
                <input
                  type="checkbox"
                  checked={form.addons.includes(a.id)}
                  onChange={() => toggleAddon(a.id)}
                />
                <span>{a.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="wl-step">
          <h2 className="wl-step__title"><span>04</span> Your details</h2>
          <p className="wl-step__note">
            Shared with the Agentis clinical team so they can prepare your chart before you arrive.
          </p>
          <div className="wl-form__row">
            <div className="wl-form__field">
              <label className="wl-form__label" htmlFor="wl-firstName">First name *</label>
              <input id="wl-firstName" className="wl-form__input" name="firstName" value={form.firstName} onChange={onChange} autoComplete="given-name" required />
            </div>
            <div className="wl-form__field">
              <label className="wl-form__label" htmlFor="wl-lastName">Last name *</label>
              <input id="wl-lastName" className="wl-form__input" name="lastName" value={form.lastName} onChange={onChange} autoComplete="family-name" required />
            </div>
          </div>
          <div className="wl-form__row">
            <div className="wl-form__field">
              <label className="wl-form__label" htmlFor="wl-email">Email *</label>
              <input id="wl-email" className="wl-form__input" type="email" name="email" value={form.email} onChange={onChange} autoComplete="email" required />
            </div>
            <div className="wl-form__field">
              <label className="wl-form__label" htmlFor="wl-phone">Mobile phone *</label>
              <input id="wl-phone" className="wl-form__input" type="tel" name="phone" value={form.phone} onChange={onChange} autoComplete="tel" required />
            </div>
          </div>
          <div className="wl-form__field">
            <label className="wl-form__label" htmlFor="wl-organization">Organization</label>
            <input id="wl-organization" className="wl-form__input" name="organization" value={form.organization} onChange={onChange} autoComplete="organization" />
          </div>
          <div className="wl-form__field">
            <label className="wl-form__label" htmlFor="wl-notes">Anything the team should know?</label>
            <textarea id="wl-notes" className="wl-form__input wl-form__textarea" name="notes" rows={3} value={form.notes} onChange={onChange} />
          </div>
        </div>

        <div className="wl-step">
          <h2 className="wl-step__title"><span>05</span> Consent and release</h2>
          <p className="wl-step__note">
            Required before the clinical team can see you. Read it, tick the box, and type your full
            name as entered above to sign.
          </p>
          <div className="wl-waiver" tabIndex={0} aria-label={WAIVER_TITLE}>
            <p className="wl-waiver__title">{WAIVER_TITLE}</p>
            {WAIVER_PARAGRAPHS.map((text, i) => <p key={i}>{text}</p>)}
          </div>
          <label className="wl-addon wl-waiver__accept">
            <input
              type="checkbox"
              name="waiverAccepted"
              checked={form.waiverAccepted}
              onChange={(e) => set('waiverAccepted', e.target.checked)}
            />
            <span>I have read and agree to the consent and release above.</span>
          </label>
          <div className="wl-form__field">
            <label className="wl-form__label" htmlFor="wl-waiverSignature">Type your full name to sign *</label>
            <input
              id="wl-waiverSignature"
              className="wl-form__input wl-waiver__signature"
              name="waiverSignature"
              value={form.waiverSignature}
              onChange={onChange}
              autoComplete="off"
              placeholder={`${form.firstName} ${form.lastName}`.trim() || 'Your full name'}
              required
            />
          </div>
        </div>

        {error && <p className="wl-form__error" role="alert">{error}</p>}

        <button type="submit" className="wl-form__submit" disabled={submitting}>
          {submitting ? 'Booking…' : 'Book appointment'}
        </button>
      </form>
    </section>
  )
}
