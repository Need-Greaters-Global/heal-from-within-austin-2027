'use client'

import { useState } from 'react'
import { TICKETS, getTicket } from '@/lib/tickets'

// The All Registrations table, with correcting and removing built in.
//
// Registrations are typed by strangers on a phone: surnames get misspelt on
// what becomes a printed badge, an email loses a letter and the confirmation
// bounces, the wrong tier gets picked from a dropdown. Fixing any of that used
// to mean opening the database by hand.
//
// Editing happens in place, one row at a time, because the thing being
// corrected is almost always visible in the row next to it — a modal would
// hide the very context that says which spelling is right.

const ROLES = [
  { value: 'physician', label: 'Physician' },
  { value: 'pharmacist', label: 'Pharmacist' },
  { value: 'researcher', label: 'Researcher' },
  { value: 'manufacturer', label: 'Manufacturer' },
  { value: 'policy', label: 'Policy / Legislative' },
  { value: 'student', label: 'Student / Resident' },
  { value: 'other', label: 'Other' },
]

const PAYMENT_STATUSES = ['pending', 'paid', 'comp']

// Retired ids that are no longer in the catalog but still sit on old rows.
const LEGACY_TICKETS = { 'early-bird': 'Early Bird, General' }

function ticketLabel(id) {
  return LEGACY_TICKETS[id] || getTicket(id)?.label || id
}

// How this person got in. Resolved server-side (see /api/admin) to the form
// the guest would recognise: the address they opened, or the code they were
// sent. Blank for anyone who paid their own way, which is most of the table —
// so it stays quiet rather than repeating "paid" in a second column.
function InvitedVia({ registration: r }) {
  if (!r.invitedVia) return <span className="admin__muted">—</span>

  return (
    <span className="admin__invited-via" title={r.invitationLabel || undefined}>
      <code>{r.invitedVia}</code>
      {r.invitationLabel && <span className="admin__muted"> {r.invitationLabel}</span>}
    </span>
  )
}

export default function RegistrationsTable({ registrations, secret, onChanged, onExport }) {
  const [editing, setEditing] = useState(null)
  const [draft, setDraft] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // The row awaiting a "yes, really" — either a normal delete, or the second
  // confirmation a paid registration demands.
  const [confirming, setConfirming] = useState(null)

  const auth = { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' }

  function startEdit(r) {
    setError('')
    setConfirming(null)
    setEditing(r.id)
    setDraft({
      firstName: r.firstName,
      lastName: r.lastName,
      email: r.email,
      organization: r.organization || '',
      role: r.role,
      ticketType: r.ticketType,
      paymentStatus: r.paymentStatus,
    })
  }

  async function save(id) {
    setBusy(true)
    setError('')
    // finally, so a dropped connection cannot leave every button disabled.
    try {
      const res = await fetch('/api/admin/registrations', {
        method: 'PATCH',
        headers: auth,
        body: JSON.stringify({ id, ...draft }),
      })
      const payload = await res.json().catch(() => ({}))
      if (!res.ok) {
        // Leave the row open so the rejected value can be corrected in place.
        setError(payload.error || 'Could not save that change.')
        return
      }
      setEditing(null)
      await onChanged()
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(r, confirmPaid) {
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/admin/registrations', {
        method: 'DELETE',
        headers: auth,
        body: JSON.stringify({ id: r.id, confirmPaid }),
      })
      const payload = await res.json().catch(() => ({}))

      if (!res.ok) {
        // A paid row comes back asking for a second yes rather than deleting.
        if (payload.needsPaidConfirmation) {
          setConfirming({ id: r.id, paid: true })
        } else {
          setConfirming(null)
        }
        setError(payload.error || 'Could not delete that registration.')
        return
      }

      setConfirming(null)
      await onChanged()
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin__card">
      <div className="admin__card-header">
        <h3 className="admin__card-title">All Registrations ({registrations.length})</h3>
        <button className="admin__export" onClick={onExport}>Export CSV</button>
      </div>

      {error && <p className="admin__invite-warning">{error}</p>}

      <div className="admin__table-wrap">
        <table className="admin__table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Organization</th>
              <th>Role</th>
              <th>Ticket</th>
              <th>Invited via</th>
              <th>Status</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {registrations.map((r) => {
              const isEditing = editing === r.id
              const isConfirming = confirming?.id === r.id

              if (isEditing) {
                return (
                  <tr key={r.id} className="admin__row--editing">
                    <td>
                      <div className="admin__edit-names">
                        <input className="admin__edit-input" value={draft.firstName}
                          onChange={(e) => setDraft({ ...draft, firstName: e.target.value })} />
                        <input className="admin__edit-input" value={draft.lastName}
                          onChange={(e) => setDraft({ ...draft, lastName: e.target.value })} />
                      </div>
                    </td>
                    <td>
                      <input className="admin__edit-input admin__edit-input--wide" type="email" value={draft.email}
                        onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
                    </td>
                    <td>
                      <input className="admin__edit-input" value={draft.organization}
                        onChange={(e) => setDraft({ ...draft, organization: e.target.value })} />
                    </td>
                    <td>
                      <select className="admin__edit-input" value={draft.role}
                        onChange={(e) => setDraft({ ...draft, role: e.target.value })}>
                        {ROLES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    </td>
                    <td>
                      <select className="admin__edit-input" value={draft.ticketType}
                        onChange={(e) => setDraft({ ...draft, ticketType: e.target.value })}>
                        {/* A retired id on an old row would otherwise vanish
                            from its own dropdown the moment it is opened. */}
                        {!getTicket(draft.ticketType) && (
                          <option value={draft.ticketType}>{ticketLabel(draft.ticketType)}</option>
                        )}
                        {TICKETS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                      </select>
                    </td>
                    <td><InvitedVia registration={r} /></td>
                    <td>
                      <select className="admin__edit-input" value={draft.paymentStatus}
                        onChange={(e) => setDraft({ ...draft, paymentStatus: e.target.value })}>
                        {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="admin__actions">
                        <button className="admin__action-btn admin__action-btn--primary"
                          disabled={busy} onClick={() => save(r.id)}>
                          {busy ? 'Saving…' : 'Save'}
                        </button>
                        <button className="admin__action-btn" disabled={busy}
                          onClick={() => { setEditing(null); setError('') }}>
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              }

              return (
                <tr key={r.id}>
                  <td>{r.firstName} {r.lastName}</td>
                  <td>{r.email}</td>
                  <td>{r.organization || '—'}</td>
                  <td>{ROLES.find((o) => o.value === r.role)?.label || r.role}</td>
                  <td>{ticketLabel(r.ticketType)}</td>
                  <td><InvitedVia registration={r} /></td>
                  <td><span className={`admin__status admin__status--${r.paymentStatus}`}>{r.paymentStatus}</span></td>
                  <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="admin__actions">
                      {isConfirming ? (
                        <>
                          <button className="admin__action-btn admin__action-btn--danger"
                            disabled={busy}
                            onClick={() => remove(r, confirming.paid)}>
                            {busy ? 'Deleting…' : confirming.paid ? 'Delete anyway' : 'Confirm delete'}
                          </button>
                          <button className="admin__action-btn" disabled={busy}
                            onClick={() => { setConfirming(null); setError('') }}>
                            Keep
                          </button>
                        </>
                      ) : (
                        <>
                          <button className="admin__action-btn" onClick={() => startEdit(r)}>Edit</button>
                          <button className="admin__action-btn admin__action-btn--danger"
                            onClick={() => { setConfirming({ id: r.id, paid: false }); setError('') }}>
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
