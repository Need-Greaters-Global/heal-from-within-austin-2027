'use client'

import { useState, useEffect, useCallback } from 'react'
import { LOUNGE_DAYS, LOUNGE_SLOTS, getLoungeDay, getLoungeService, formatSlot, formatAddons } from '@/lib/lounge'
import { downloadCsv } from '@/lib/csv'
import { WAIVER_TITLE, WAIVER_PARAGRAPHS, WAIVER_VERSION } from '@/lib/lounge-waiver'

// Day-of list for the clinical team. Password in, list out, refreshed every
// minute so a booking made from the hall shows up without a reload. The
// on-site flow (Sara, Sep 3 2026): attendee shows the reservation in the app
// plus photo ID, the team matches it against this list, treatment proceeds.

const STORAGE_KEY = 'pepmed-lounge-team'
const REFRESH_MS = 60 * 1000

// When the consent was signed, in the venue's time zone.
function formatSignedAt(value) {
  if (!value) return ''
  return `${new Date(value).toLocaleString('en-US', {
    timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short',
  })} ET`
}

// Sep 17 2026 (Sara by text, day one): the Arete team asked to "look at the
// intake forms" — the list only said signed. The form an attendee fills in is
// the booking itself: service, add-on interest, the free-text note to the
// team, and the consent and release they signed. This is that record, laid
// out per person. There is no medical questionnaire in the booking; the
// on-site health screening is the provider's own step.
function BookingForm({ booking: b, onPrint }) {
  const signed = b.waiverSigned
  const sameText = !b.waiverVersion || b.waiverVersion === WAIVER_VERSION
  return (
    <div className="wl-team__form" id={`form-${b.id}`}>
      <div className="wl-team__form-grid">
        <div>
          <span className="wl-team__form-label">Attendee</span>
          <strong>{b.firstName} {b.lastName}</strong>
          <span>{b.email}</span>
          <span>{b.phone}</span>
          {b.organization && <span>{b.organization}</span>}
        </div>
        <div>
          <span className="wl-team__form-label">Booked</span>
          <strong>{getLoungeService(b.service)?.label || b.service}</strong>
          <span>{getLoungeDay(b.day)?.short} · {formatSlot(b.slot)}</span>
          <span>Add-on interest: {formatAddons(b.addons) || 'none'}</span>
        </div>
        <div>
          <span className="wl-team__form-label">Anything the team should know?</span>
          {b.notes ? <p className="wl-team__form-notes">{b.notes}</p> : <span>Nothing entered.</span>}
        </div>
        <div>
          <span className="wl-team__form-label">Consent and release</span>
          {signed ? (
            <>
              <strong>Signed by {b.waiverSignature}</strong>
              <span>{formatSignedAt(b.waiverAcceptedAt)}</span>
              <span>Form version {b.waiverVersion || WAIVER_VERSION}</span>
            </>
          ) : (
            <strong className="wl-team__form-unsigned">NOT signed. Sign on paper before treatment.</strong>
          )}
        </div>
      </div>
      <div>
        <button type="button" className="wl-team__btn wl-team__btn--quiet wl-team__btn--small" onClick={onPrint}>
          Print this form
        </button>
      </div>
      <details className="wl-team__form-text">
        <summary>{signed ? 'The text they signed' : 'The consent text'}{sameText ? '' : ' (current wording; an earlier version was signed)'}</summary>
        <h3>{WAIVER_TITLE}</h3>
        {WAIVER_PARAGRAPHS.map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)}
      </details>
    </div>
  )
}

// One signed form as a printable document, one per page. Lana (Agentis) on
// day one: "We need to download all those waivers if possible" — the browser's
// Print → Save as PDF turns the set below into a single PDF, one attendee per
// page, with the exact consent text, the typed signature and the timestamp.
function WaiverDocument({ booking: b }) {
  return (
    <article className="wl-print__doc">
      <header className="wl-print__head">
        <span>PepMed 2026 · Wellness Lounge · Presented by Arete</span>
        <h1>{WAIVER_TITLE}</h1>
      </header>
      <dl className="wl-print__meta">
        <div><dt>Attendee</dt><dd>{b.firstName} {b.lastName}</dd></div>
        <div><dt>Email</dt><dd>{b.email}</dd></div>
        <div><dt>Phone</dt><dd>{b.phone}</dd></div>
        {b.organization && <div><dt>Organization</dt><dd>{b.organization}</dd></div>}
        <div><dt>Service</dt><dd>{getLoungeService(b.service)?.label || b.service}</dd></div>
        <div><dt>Appointment</dt><dd>{getLoungeDay(b.day)?.short} · {formatSlot(b.slot)}</dd></div>
        <div><dt>Add-on interest</dt><dd>{formatAddons(b.addons) || 'none'}</dd></div>
        <div><dt>Note to the team</dt><dd>{b.notes || 'none'}</dd></div>
      </dl>
      <section className="wl-print__text">
        {WAIVER_PARAGRAPHS.map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)}
      </section>
      <footer className="wl-print__sign">
        {b.waiverSigned ? (
          <>
            <dl className="wl-print__sign-fields">
              <div><dt>Signature (typed)</dt><dd className="wl-print__signature">{b.waiverSignature}</dd></div>
              <div><dt>Signed</dt><dd>{formatSignedAt(b.waiverAcceptedAt)}</dd></div>
              <div><dt>Form version</dt><dd>{b.waiverVersion || WAIVER_VERSION}</dd></div>
            </dl>
            <p className="wl-print__note">Signed electronically on the PepMed 2026 booking form (congress2026.pepmed.org/lounge) by typing the full name above, which the form requires to match the name on the booking.</p>
          </>
        ) : (
          <p className="wl-print__unsigned">NOT signed online. Signature: ______________________________ Date: ______________</p>
        )}
      </footer>
    </article>
  )
}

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
  const [openId, setOpenId] = useState(null)
  // Bookings queued for printing. Set → the print section renders → the print
  // dialog opens → cleared when it closes, so the screen never shows it.
  const [printSet, setPrintSet] = useState(null)

  useEffect(() => {
    if (!printSet) return undefined
    const done = () => setPrintSet(null)
    window.addEventListener('afterprint', done)
    const timer = setTimeout(() => window.print(), 50)
    return () => { clearTimeout(timer); window.removeEventListener('afterprint', done) }
  }, [printSet])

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
      ['Time (ET)', 'First Name', 'Last Name', 'Service', 'Add-on interest', 'Waiver', 'Signed by', 'Signed at', 'Email', 'Phone', 'Organization', 'Notes to the team'],
      rows.map((b) => [
        formatSlot(b.slot), b.firstName, b.lastName, getLoungeService(b.service)?.label || b.service,
        formatAddons(b.addons), b.waiverSigned ? 'signed' : 'NOT signed', b.waiverSignature || '', formatSignedAt(b.waiverAcceptedAt),
        b.email, b.phone, b.organization || '', b.notes || '',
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
          <button
            type="button"
            className="wl-team__btn"
            onClick={() => setPrintSet(rows.filter((b) => b.waiverSigned))}
            disabled={!rows.some((b) => b.waiverSigned)}
            title="Opens the print dialog; choose Save as PDF for one file with one attendee per page"
          >
            Print all waivers
          </button>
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

      {printSet && (
        <div className="wl-print" aria-hidden="true">
          {printSet.map((b) => <WaiverDocument key={b.id} booking={b} />)}
        </div>
      )}

      {bySlot.map((group) => (
        <section key={group.slot} className="wl-team__slot">
          <h2 className="wl-team__slot-time">{formatSlot(group.slot)}</h2>
          <div className="wl-team__rows">
            {group.bookings.map((b) => (
              <div key={b.id} className={`wl-team__entry ${openId === b.id ? 'wl-team__entry--open' : ''}`}>
                <div className="wl-team__row">
                  <div className="wl-team__who">
                    <strong>{b.firstName} {b.lastName}</strong>
                    <span>{b.email} · {b.phone}</span>
                  </div>
                  <div className="wl-team__what">
                    <strong>{getLoungeService(b.service)?.label || b.service}</strong>
                    {formatAddons(b.addons) && <span>Interested in: {formatAddons(b.addons)}</span>}
                    {b.notes && <span className="wl-team__has-note">Has a note for the team</span>}
                  </div>
                  <span className={`wl-team__waiver ${b.waiverSigned ? 'wl-team__waiver--ok' : 'wl-team__waiver--no'}`}>
                    {b.waiverSigned ? 'Waiver signed' : 'Waiver NOT signed'}
                  </span>
                  <button
                    type="button"
                    className="wl-team__btn wl-team__btn--quiet wl-team__btn--small"
                    aria-expanded={openId === b.id}
                    aria-controls={`form-${b.id}`}
                    onClick={() => setOpenId(openId === b.id ? null : b.id)}
                  >
                    {openId === b.id ? 'Hide form' : 'View form'}
                  </button>
                </div>
                {openId === b.id && <BookingForm booking={b} onPrint={() => setPrintSet([b])} />}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
