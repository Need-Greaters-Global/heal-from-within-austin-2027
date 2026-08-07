'use client'

import { downloadCsv } from '@/lib/csv'

// Two forms that live on pepmed.org rather than on this site: the dinner RSVP
// and the PCAC hearing signup. The rows are read across from that site's
// database and are read-only here — edits and cancellations still happen in
// pepmed.org's own event admin.

// EventRsvp.event holds the slug; these are the titles the invitations use.
const EVENT_LABELS = {
  'pcac-dinner-2026': 'An Evening with AAPM',
  'vip-dinner-2026': 'VIP Fireside Chat & Dinner',
}

const eventLabel = (slug) => EVENT_LABELS[slug] || slug

const day = (value) => (value ? new Date(value).toLocaleDateString() : '—')

const dietary = (list) => (list?.length ? list.join(', ') : 'None')

// The RSVP row is a person; the plus one is a second cover the caterer has to
// count. Seats, not rows, are what the venue needs.
const seatsOf = (rows) => rows.length + rows.filter((r) => r.plusOne).length

const guestOf = (r) => (r.plusOne ? r.plusOneName || 'Yes, name not given' : 'None')

function Shell({ title, count, note, children, onExport, exportDisabled }) {
  return (
    <div className="admin__card">
      <div className="admin__card-header">
        <h3 className="admin__card-title">{title} ({count})</h3>
        {onExport && (
          <button className="admin__export" onClick={onExport} disabled={exportDisabled}>
            Export CSV
          </button>
        )}
      </div>
      <span className="admin__card-note">{note}</span>
      {children}
    </div>
  )
}

// Loading and failure look the same for both tabs, and neither is an error the
// admin can act on beyond "try again" — so say what happened and stop there.
function Status({ loading, error }) {
  if (loading) return <p className="admin__empty">Loading from pepmed.org…</p>
  return <p className="admin__empty">{error}</p>
}

export function DinnerRsvps({ rows, loading, error }) {
  const list = rows || []

  return (
    <Shell
      title="Dinner RSVPs"
      count={list.length}
      note={
        loading || error
          ? 'Collected on pepmed.org — read-only here.'
          : `${seatsOf(list)} seats including plus ones · collected on pepmed.org, read-only here.`
      }
      onExport={() =>
        downloadCsv(
          'pepmed-dinner-rsvps.csv',
          ['Event', 'First Name', 'Last Name', 'Email', 'Phone', 'Title',
            'Organization', 'Connection', 'Guest', 'Dietary', 'Notes', 'RSVPd'],
          list.map((r) => [
            eventLabel(r.event), r.firstName, r.lastName, r.email, r.phone,
            r.title, r.organization, r.role, guestOf(r), dietary(r.dietary),
            r.notes, new Date(r.createdAt).toISOString(),
          ])
        )
      }
      exportDisabled={list.length === 0}
    >
      {loading || error ? (
        <Status loading={loading} error={error} />
      ) : list.length === 0 ? (
        <p className="admin__empty">No dinner RSVPs yet</p>
      ) : (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Organization</th>
                <th>Connection</th>
                <th>Event</th>
                <th>Guest</th>
                <th>Dietary</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td>{r.firstName} {r.lastName}{r.title ? `, ${r.title}` : ''}</td>
                  <td><a href={`mailto:${r.email}`}>{r.email}</a></td>
                  <td>{r.phone || '—'}</td>
                  <td>{r.organization || '—'}</td>
                  <td>{r.role || '—'}</td>
                  <td>{eventLabel(r.event)}</td>
                  <td>{guestOf(r)}</td>
                  <td>{dietary(r.dietary)}</td>
                  <td>{day(r.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Shell>
  )
}

export function HearingSignups({ rows, loading, error }) {
  const list = rows || []
  const smsOptIns = list.filter((s) => s.smsConsent).length

  return (
    <Shell
      title="PCAC Hearing Signups"
      count={list.length}
      note={
        loading || error
          ? 'Collected on pepmed.org — read-only here.'
          : `${smsOptIns} opted in to SMS alerts · collected on pepmed.org, read-only here.`
      }
      onExport={() =>
        downloadCsv(
          'pepmed-hearing-signups.csv',
          ['Name', 'Email', 'Phone', 'SMS Consent', 'Consented At', 'Status', 'Signed Up'],
          list.map((s) => [
            s.name, s.email, s.phone, s.smsConsent ? 'Yes' : 'No',
            s.consentAt ? new Date(s.consentAt).toISOString() : '',
            s.status, new Date(s.createdAt).toISOString(),
          ])
        )
      }
      exportDisabled={list.length === 0}
    >
      {loading || error ? (
        <Status loading={loading} error={error} />
      ) : list.length === 0 ? (
        <p className="admin__empty">No hearing signups yet</p>
      ) : (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>SMS alerts</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td><a href={`mailto:${s.email}`}>{s.email}</a></td>
                  <td>{s.phone || '—'}</td>
                  <td>{s.smsConsent ? `Yes · ${day(s.consentAt)}` : 'No'}</td>
                  <td><span className={`admin__status admin__status--${s.status}`}>{s.status}</span></td>
                  <td>{day(s.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Shell>
  )
}
