'use client'

import { useState, useEffect, useCallback } from 'react'
import { downloadCsv } from '@/lib/csv'
import {
  LOUNGE_DAYS, LOUNGE_SLOTS, getLoungeDay, getLoungeService, formatSlot, formatAddons,
} from '@/lib/lounge'
import { isWaiverSigned } from '@/lib/lounge-waiver'

// Wellness Lounge bookings. Agentis charts from this list before the event,
// so the export carries everything they asked for on Sep 2 2026 (contact
// details, day, time, service, add-on interest) and nothing they didn't.
// Cancelling frees the seat immediately — the capacity is a row count.

const dayLabel = (id) => getLoungeDay(id)?.short || id
const serviceLabel = (id) => getLoungeService(id)?.label || id
const booked = (value) => new Date(value).toLocaleString('en-US', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York',
})

export default function LoungeManager({ secret }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [filterDay, setFilterDay] = useState('all')

  const auth = { Authorization: `Bearer ${secret}` }

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/lounge', { headers: auth })
      if (!res.ok) throw new Error('Could not load bookings.')
      setData(await res.json())
      setError('')
    } catch (err) {
      setError(err.message)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secret])

  useEffect(() => { load() }, [load])

  async function cancel(b) {
    const when = `${dayLabel(b.day)} ${formatSlot(b.slot)}`
    if (!confirm(`Cancel ${b.firstName} ${b.lastName}'s ${serviceLabel(b.service)} at ${when}? This frees the seat.`)) return
    setBusy(b.id)
    try {
      const res = await fetch(`/api/admin/lounge/${b.id}`, { method: 'DELETE', headers: auth })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || 'Could not cancel the booking.')
      }
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const bookings = data?.bookings || []
  const rows = filterDay === 'all' ? bookings : bookings.filter((b) => b.day === filterDay)
  const capacity = data?.capacity ?? 0
  const perDay = LOUNGE_SLOTS.length * capacity

  function exportCsv() {
    downloadCsv(
      `pepmed-wellness-lounge${filterDay === 'all' ? '' : `-${filterDay}`}.csv`,
      ['Day', 'Date', 'Time (ET)', 'Service', 'Add-on interest', 'First Name', 'Last Name',
        'Email', 'Phone', 'Organization', 'Notes', 'Waiver signed', 'Signed by', 'Booked (ET)', 'Confirmation sent'],
      rows.map((b) => [
        getLoungeDay(b.day)?.label || b.day, getLoungeDay(b.day)?.date || '', formatSlot(b.slot),
        serviceLabel(b.service), formatAddons(b.addons), b.firstName, b.lastName, b.email, b.phone,
        b.organization || '', b.notes || '', isWaiverSigned(b) ? 'yes' : 'no', b.waiverSignature || '',
        booked(b.createdAt), b.confirmationSentAt ? 'yes' : 'no',
      ]),
    )
  }

  return (
    <div className="admin__card">
      <div className="admin__card-header">
        <h3 className="admin__card-title">Wellness Lounge ({rows.length})</h3>
        <button className="admin__export" onClick={exportCsv} disabled={!rows.length}>
          Export CSV
        </button>
      </div>
      <span className="admin__card-note">
        Agentis Longevity appointments · {capacity} per 30-minute slot · send them the CSV before the event.
      </span>

      {data && (
        <div className="admin__stats" style={{ marginTop: 20 }}>
          {LOUNGE_DAYS.map((d) => {
            const taken = bookings.filter((b) => b.day === d.id).length
            return (
              <div key={d.id} className="admin__stat">
                <span className="admin__stat-label">{d.short}</span>
                <span className="admin__stat-value">{taken} / {perDay}</span>
              </div>
            )
          })}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, margin: '20px 0 12px' }}>
        {['all', ...LOUNGE_DAYS.map((d) => d.id)].map((id) => (
          <button
            key={id}
            className={`admin__action-btn ${filterDay === id ? 'admin__action-btn--primary' : ''}`}
            onClick={() => setFilterDay(id)}
          >
            {id === 'all' ? 'Both days' : dayLabel(id)}
          </button>
        ))}
      </div>

      {error && <p className="admin__notice admin__notice--error">{error}</p>}

      {!data && !error && <p className="admin__empty">Loading…</p>}

      {data && !rows.length && <p className="admin__empty">No bookings yet.</p>}

      {rows.length > 0 && (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th>Day</th>
                <th>Time</th>
                <th>Service</th>
                <th>Add-ons</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Organization</th>
                <th>Waiver</th>
                <th>Booked</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id}>
                  <td>{dayLabel(b.day)}</td>
                  <td>{formatSlot(b.slot)}</td>
                  <td>{serviceLabel(b.service)}</td>
                  <td>{formatAddons(b.addons) || '—'}</td>
                  <td title={b.notes || ''}>{b.firstName} {b.lastName}</td>
                  <td>{b.email}</td>
                  <td>{b.phone}</td>
                  <td>{b.organization || '—'}</td>
                  <td title={b.waiverSignature ? `Signed by ${b.waiverSignature} (${b.waiverVersion})` : ''}>
                    <span className={`admin__status admin__status--${isWaiverSigned(b) ? 'paid' : 'pending'}`}>
                      {isWaiverSigned(b) ? 'signed' : 'unsigned'}
                    </span>
                  </td>
                  <td>{booked(b.createdAt)}{!b.confirmationSentAt && ' · unsent'}</td>
                  <td>
                    <button
                      className="admin__action-btn admin__action-btn--danger"
                      onClick={() => cancel(b)}
                      disabled={busy === b.id}
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
