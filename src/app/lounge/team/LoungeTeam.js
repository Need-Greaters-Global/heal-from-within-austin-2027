'use client'

import { useState, useEffect, useCallback } from 'react'
import { LOUNGE_DAYS, LOUNGE_SLOTS, getLoungeDay, getLoungeService, formatSlot, formatAddons } from '@/lib/lounge'
import { downloadCsv } from '@/lib/csv'

// Day-of list for the clinical team. Password in, list out, refreshed every
// minute so a booking made from the hall shows up without a reload. The
// on-site flow (Sara, Sep 3 2026): attendee shows the reservation in the app
// plus photo ID, the team matches it against this list, treatment proceeds.

const STORAGE_KEY = 'pepmed-lounge-team'
const REFRESH_MS = 60 * 1000

// Today's day id when the congress is on, otherwise Day 1.
function defaultDay() {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })
  return today === '2026-09-18' ? 'day2' : 'day1'
}

export default function LoungeTeam() {
  const [password, setPassword] = useState('')
  const [authed, setAuthed] = useState(false)
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')
  const [day, setDay] = useState('day1')
  const [search, setSearch] = useState('')

  const load = useCallback(async (secret) => {
    const res = await fetch('/api/lounge/team', { headers: { Authorization: `Bearer ${secret}` }, cache: 'no-store' })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      throw new Error(json.error || 'Could not load the list.')
    }
    const json = await res.json()
    setBookings(json.bookings)
  }, [])

  useEffect(() => {
    setDay(defaultDay())
    let saved = ''
    try { saved = localStorage.getItem(STORAGE_KEY) || '' } catch { /* private mode */ }
    if (!saved) return
    setPassword(saved)
    load(saved).then(() => setAuthed(true)).catch(() => {
      try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
    })
  }, [load])

  useEffect(() => {
    if (!authed) return undefined
    const timer = setInterval(() => load(password).catch(() => {}), REFRESH_MS)
    return () => clearInterval(timer)
  }, [authed, password, load])

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    try {
      await load(password)
      setAuthed(true)
      try { localStorage.setItem(STORAGE_KEY, password) } catch { /* ignore */ }
    } catch (err) {
      setError(err.message === 'Unauthorized' ? 'That password is not right.' : err.message)
    }
  }

  function logout() {
    try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
    setAuthed(false)
    setPassword('')
    setBookings(null)
  }

  if (!authed) {
    return (
      <div className="wl-team wl-team--login">
        <form className="wl-team__login" onSubmit={handleLogin}>
          <span className="wl-hero__label">PepMed 2026 · Wellness Lounge</span>
          <h1 className="wl-team__title">TEAM LIST</h1>
          <label className="wl-form__label" htmlFor="wl-team-password">Team password</label>
          <input
            id="wl-team-password"
            className="wl-form__input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
          {error && <p className="wl-form__error" role="alert">{error}</p>}
          <button type="submit" className="wl-form__submit">Open the list</button>
        </form>
      </div>
    )
  }

  const needle = search.trim().toLowerCase()
  const rows = (bookings || [])
    .filter((b) => b.day === day)
    .filter((b) => !needle || `${b.firstName} ${b.lastName}`.toLowerCase().includes(needle) || b.email.toLowerCase().includes(needle))

  const bySlot = LOUNGE_SLOTS
    .map((slot) => ({ slot, bookings: rows.filter((b) => b.slot === slot) }))
    .filter((group) => group.bookings.length)

  function exportCsv() {
    downloadCsv(
      `pepmed-lounge-${day}.csv`,
      ['Time (ET)', 'First Name', 'Last Name', 'Service', 'Add-on interest', 'Waiver', 'Signed by', 'Email', 'Phone'],
      rows.map((b) => [
        formatSlot(b.slot), b.firstName, b.lastName, getLoungeService(b.service)?.label || b.service,
        formatAddons(b.addons), b.waiverSigned ? 'signed' : 'NOT signed', b.waiverSignature || '', b.email, b.phone,
      ]),
    )
  }

  return (
    <div className="wl-team">
      <header className="wl-team__header">
        <div>
          <span className="wl-hero__label">PepMed 2026 · Wellness Lounge</span>
          <h1 className="wl-team__title">TEAM LIST</h1>
        </div>
        <div className="wl-team__tools">
          <button type="button" className="wl-team__btn" onClick={exportCsv} disabled={!rows.length}>Export CSV</button>
          <button type="button" className="wl-team__btn wl-team__btn--quiet" onClick={logout}>Log out</button>
        </div>
      </header>

      <div className="wl-team__bar">
        <div className="wl-days wl-days--compact">
          {LOUNGE_DAYS.map((d) => (
            <button key={d.id} type="button" className={`wl-day ${day === d.id ? 'wl-day--active' : ''}`} onClick={() => setDay(d.id)}>
              <span className="wl-day__label">{d.label}</span>
              <span className="wl-day__date">{d.date}</span>
            </button>
          ))}
        </div>
        <input
          className="wl-form__input wl-team__search"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <p className="wl-step__note">
        {rows.length} appointment{rows.length === 1 ? '' : 's'} on {getLoungeDay(day)?.short}. Match the attendee&apos;s
        name and photo ID against this list. An unsigned waiver must be signed on site before treatment.
      </p>

      {!bookings && <p className="wl-step__note">Loading…</p>}
      {bookings && !bySlot.length && <p className="wl-step__note">No appointments{needle ? ' match' : ' yet'}.</p>}

      {bySlot.map((group) => (
        <section key={group.slot} className="wl-team__slot">
          <h2 className="wl-team__slot-time">{formatSlot(group.slot)}</h2>
          <div className="wl-team__rows">
            {group.bookings.map((b) => (
              <div key={b.id} className="wl-team__row">
                <div className="wl-team__who">
                  <strong>{b.firstName} {b.lastName}</strong>
                  <span>{b.email} · {b.phone}</span>
                </div>
                <div className="wl-team__what">
                  <strong>{getLoungeService(b.service)?.label || b.service}</strong>
                  {formatAddons(b.addons) && <span>Interested in: {formatAddons(b.addons)}</span>}
                </div>
                <span className={`wl-team__waiver ${b.waiverSigned ? 'wl-team__waiver--ok' : 'wl-team__waiver--no'}`}>
                  {b.waiverSigned ? 'Waiver signed' : 'Waiver NOT signed'}
                </span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
