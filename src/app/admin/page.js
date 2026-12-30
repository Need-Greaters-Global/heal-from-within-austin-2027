'use client'

import { useState, useEffect } from 'react'
import InviteManager from './InviteManager'
import InviteLinkManager from './InviteLinkManager'
import RegistrationsTable from './RegistrationsTable'
import CampaignManager from './CampaignManager'
import PushManager from './PushManager'
import { DinnerRsvps, HearingSignups } from './PepmedForms'
import LoungeManager from './LoungeManager'
import MerchManager from './MerchManager'
import SpeakerManager from './SpeakerManager'
import { downloadCsv } from '@/lib/csv'
import RegistrationSwitch from './RegistrationSwitch'
import { getTicket } from '@/lib/tickets'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import { FOLLOW_UP_SUBJECT, FOLLOW_UP_SIGN_OFF } from '@/lib/emails/sponsor'
import './admin.css'

// What the waitlist's `audience` column means, read from the same list the
// sign-up forms offer. Rows written before the question was asked have none,
// and an unknown id is shown as it was stored rather than hidden: a value this
// page cannot name is something to notice, not something to swallow.
function audienceLabel(id) {
  if (!id) return 'not asked'
  return CONFERENCE.audiences.find((a) => a.id === id)?.label || id
}

// What the first screen draws, counted off the waitlist itself.
//
// The dashboard this page came from opened on paid registrations and revenue.
// Austin has neither and will not until registration opens in February. What
// it has is a list of people who asked to be told, so that is what it shows:
// who they say they are, and when they arrived.
function tally(waitlist) {
  const audiences = new Map()
  const days = new Map()

  for (const row of waitlist) {
    const id = row.audience || ''
    audiences.set(id, (audiences.get(id) || 0) + 1)
    const day = new Date(row.createdAt).toISOString().slice(0, 10)
    days.set(day, (days.get(day) || 0) + 1)
  }

  return {
    audiences: [...audiences]
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count),
    // The last fortnight, oldest first, so the chart reads left to right.
    days: [...days]
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14),
  }
}

// Who somebody says they are: the list on the sign-up and registration forms.
const ROLE_LABELS = Object.fromEntries(CONFERENCE.audiences.map((a) => [a.id, a.label]))

// Retired ids that are no longer in the ticket catalog but still sit on old
// registration rows. Everything current is read from the catalog itself, so a
// new tier shows up here without being spelled out twice.
const TICKET_LABELS = {
  'early-bird': 'Early Bird, General',
}

function ticketLabel(id) {
  return TICKET_LABELS[id] || getTicket(id)?.label || id
}

// The dinner and hearing lists come from pepmed.org's own database, so they
// are fetched only when one of those tabs is opened rather than on every
// dashboard load — a cross-region query has no business delaying the
// registration numbers.
const PEPMED_TABS = ['dinner', 'hearing']

export default function AdminDashboard() {
  const [authed, setAuthed] = useState(false)
  const [password, setPassword] = useState('')
  // Empty on purpose. The password is typed once and exchanged for a pass in a
  // cookie that no script can read; the browser adds it to every request below.
  const secret = ''
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')
  const [pepmed, setPepmed] = useState(null)
  const [pepmedError, setPepmedError] = useState('')

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    let res = null
    try {
      res = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { Authorization: `Bearer ${password}` },
      })
      if (res.ok) res = await fetch('/api/admin')
    } catch {
      setError('The panel could not be reached. Try again.')
      setLoading(false)
      return
    }

    if (!res.ok) {
      const { error: reason } = await res.json().catch(() => ({}))
      setError(res.status === 401 ? 'Invalid credentials' : reason || 'The panel could not be reached. Try again.')
      setLoading(false)
      return
    }

    const json = await res.json()
    setData(json)
    setAuthed(true)
    setLoading(false)
    setPassword('')
  }

  useEffect(() => {
    // The panel used to keep the password itself here.
    localStorage.removeItem('aapm-admin-secret')
    // Still signed in from before? If not, the sign-in form is simply there.
    fetch('/api/admin')
      .then(async (r) => {
        if (!r.ok) return
        setData(await r.json())
        setAuthed(true)
      })
      .catch(() => {})
  }, [])

  // Loaded once, on first visit to either pepmed.org tab. The route answers
  // 200 with an `error` string when that database is unreachable, so a failure
  // there shows a note in the tab instead of looking like a lost session.
  useEffect(() => {
    if (!authed || pepmed || !PEPMED_TABS.includes(activeTab)) return

    let cancelled = false
    fetch('/api/admin/pepmed', { headers: { Authorization: `Bearer ${secret}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Could not load pepmed.org form data.'))))
      .then((json) => {
        if (cancelled) return
        setPepmed(json)
        setPepmedError(json.error || '')
      })
      .catch((err) => {
        if (!cancelled) setPepmedError(err.message)
      })

    return () => { cancelled = true }
  }, [authed, activeTab, pepmed, secret])

  async function refreshData() {
    const res = await fetch('/api/admin', { headers: { Authorization: `Bearer ${secret}` } })
    if (res.ok) {
      const json = await res.json()
      setData(json)
    }
  }

  async function handleExport() {
    const res = await fetch('/api/admin/export', {
      headers: { Authorization: `Bearer ${secret}` },
    })
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'heal-from-within-registrations.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  async function handleReview(id, status) {
    const res = await fetch('/api/admin/verify', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({ id, status }),
    })
    if (res.ok) await refreshData()
  }

  async function handleLogout() {
    const gone = await fetch('/api/admin/session', { method: 'DELETE' }).catch(() => null)
    // 401 means the pass had already ended.
    if (!gone || (!gone.ok && gone.status !== 401)) {
      window.alert('Could not sign out. Check the connection and try again.')
      return
    }
    setAuthed(false)
    setData(null)
    setPassword('')
    setPepmed(null)
    setPepmedError('')
  }

  if (!authed) {
    return (
      <div className="admin-login">
        <form className="admin-login__form" onSubmit={handleLogin}>
          <img
            className="admin__mark"
            src="/brand/animation/hfw-austin-2027-logo-loop-with-aapm-transparent-navy-still.png"
            alt="Heal From Within, 2027 Conference, Austin"
            width="1600"
            height="480"
          />
          <input
            type="password"
            className="admin-login__input"
            placeholder="Enter admin password"
            autoComplete="current-password"
            aria-label="Admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <span className="admin-login__error">{error}</span>}
          <button type="submit" className="admin-login__btn" disabled={loading}>
            {loading ? 'Verifying...' : 'Access Dashboard'}
          </button>
        </form>
      </div>
    )
  }

  const { stats, roleCounts, dailyRegistrations, registrations, contacts, sponsors, waitlist = [] } = data

  const maxDaily = Math.max(...dailyRegistrations.map((d) => d.count), 1)

  // Discounted tiers the automated checks could not clear on their own.
  const counts = tally(waitlist)
  const maxDay = Math.max(1, ...counts.days.map((d) => d.count))

  const needsReview = registrations.filter((r) => r.verificationStatus === 'pending')
  const pendingCount = needsReview.length

  return (
    <div className="admin">
      <header className="admin__header">
        <div className="admin__header-left">
          <img
            className="admin__mark"
            src="/brand/animation/hfw-austin-2027-logo-loop-with-aapm-transparent-navy-still.png"
            alt="Heal From Within, 2027 Conference, Austin"
            width="1600"
            height="480"
          />
          <span className="admin__subtitle">Austin 2027 Dashboard</span>
        </div>
        <button className="admin__logout" onClick={handleLogout}>Logout</button>
      </header>

      <nav className="admin__tabs">
        {/* Austin's five. The rest of this dashboard -- verification, revenue, invites, links, campaigns, app push,
            sponsors, lounge, shop, and the two that read pepmed.org's own
            database -- belongs to the first conference and has nothing behind
            it here. The code for each is left where it is, so a tab comes back
            by being named again once the thing it manages exists. */}
        {['overview', 'waitlist', 'registrations', 'contacts', 'speakers'].map((tab) => (
          <button
            key={tab}
            className={`admin__tab ${activeTab === tab ? 'admin__tab--active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
            {tab === 'verification' && pendingCount > 0 && (
              <span className="admin__tab-badge">{pendingCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="admin__content">

        {activeTab === 'overview' && (
          <>
            <div className="admin__grid">
              <div className="admin__card">
                <h3 className="admin__card-title">Who is signing up</h3>
                {counts.audiences.length === 0 ? (
                  <p className="admin__empty">Nobody on the list yet</p>
                ) : (
                  <div className="admin__bars">
                    {counts.audiences.map(({ id, count }) => (
                      <div key={id || 'none'} className="admin__bar-row">
                        <span className="admin__bar-label">{audienceLabel(id)}</span>
                        <div className="admin__bar-track">
                          <div
                            className="admin__bar-fill"
                            style={{ width: `${(count / waitlist.length) * 100}%` }}
                          />
                        </div>
                        <span className="admin__bar-count">{count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="admin__card">
                <h3 className="admin__card-title">Sign-ups by day</h3>
                {counts.days.length === 0 ? (
                  <p className="admin__empty">No data yet</p>
                ) : (
                  <div className="admin__chart">
                    {counts.days.map(({ date, count }) => (
                      <div key={date} className="admin__chart-col">
                        <div
                          className="admin__chart-bar"
                          style={{ height: `${(count / maxDay) * 100}%` }}
                        />
                        <span className="admin__chart-label">{date.slice(5)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="admin__card">
              <div className="admin__card-header">
                <h3 className="admin__card-title">Latest sign-ups</h3>
                <span className="admin__subtitle">
                  {waitlist.length} on the list, {contacts.length} message
                  {contacts.length === 1 ? '' : 's'}
                </span>
              </div>
              {waitlist.length === 0 ? (
                <p className="admin__empty">Nobody has signed up yet</p>
              ) : (
                <div className="admin__table-wrap">
                  <table className="admin__table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Coming as</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {waitlist.slice(0, 10).map((w) => (
                        <tr key={w.id}>
                          <td>{w.name}</td>
                          <td>{w.email}</td>
                          <td>{audienceLabel(w.audience)}</td>
                          <td>{new Date(w.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'registrations' && (
          <>
            <RegistrationSwitch secret={secret} />
            <RegistrationsTable
              registrations={registrations}
              secret={secret}
              onChanged={refreshData}
              onExport={handleExport}
            />
          </>
        )}

        {activeTab === 'verification' && (
          <div className="admin__card">
            <div className="admin__card-header">
              <h3 className="admin__card-title">Eligibility Review ({pendingCount})</h3>
              <span className="admin__card-note">
                Medical is checked against the NPI registry; Government and Student by email
                domain. Only registrations the automated checks could not clear appear here.
              </span>
            </div>

            {pendingCount === 0 ? (
              <p className="admin__empty">Nothing waiting — every discounted registration cleared automatically.</p>
            ) : (
              <div className="admin__table-wrap">
                <table className="admin__table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Rate</th>
                      <th>Why it was held</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {needsReview.map((r) => (
                      <tr key={r.id}>
                        <td>{r.firstName} {r.lastName}</td>
                        <td>{r.email}</td>
                        <td>{ticketLabel(r.ticketType)}</td>
                        <td>{r.verificationNote || '—'}</td>
                        <td>
                          <div className="admin__actions">
                            <button
                              className="admin__action-btn admin__action-btn--primary"
                              onClick={() => handleReview(r.id, 'auto_approved')}
                            >
                              Approve
                            </button>
                            <button
                              className="admin__action-btn admin__action-btn--danger"
                              onClick={() => handleReview(r.id, 'rejected')}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'revenue' && (
          <>
            <div className="admin__grid">
              <div className="admin__card">
                <h3 className="admin__card-title">Total Revenue</h3>
                <div className="admin__revenue-total">
                  <span className="admin__revenue-amount">${(stats.totalRevenue / 100).toLocaleString()}</span>
                  <span className="admin__revenue-label">Combined</span>
                </div>
                <div className="admin__revenue-breakdown" style={{ marginTop: '24px' }}>
                  <div className="admin__revenue-row">
                    <span>Registration Revenue</span>
                    <span>${(stats.registrationRevenue / 100).toLocaleString()}</span>
                  </div>
                  <div className="admin__revenue-row">
                    <span>Sponsorship Revenue</span>
                    <span>${(stats.sponsorRevenue / 100).toLocaleString()}</span>
                  </div>
                  <div className="admin__revenue-row">
                    <span>Paying Registrations</span>
                    <span>{stats.payingRegistrations}</span>
                  </div>
                  <div className="admin__revenue-row">
                    <span>Comped</span>
                    <span>{stats.compedRegistrations}</span>
                  </div>
                  <div className="admin__revenue-row">
                    <span>Awaiting Payment</span>
                    <span>{stats.pendingRegistrations}</span>
                  </div>
                  <div className="admin__revenue-row">
                    <span>Paid Sponsors</span>
                    <span>{stats.paidSponsors}</span>
                  </div>
                  <div className="admin__revenue-row admin__revenue-row--total">
                    <span>Target</span>
                    <span>$329,000</span>
                  </div>
                  <div className="admin__revenue-row">
                    <span>Progress</span>
                    <span>{((stats.totalRevenue / 32900000) * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <div className="admin__card">
                <h3 className="admin__card-title">Revenue Split</h3>
                {stats.totalRevenue === 0 ? (
                  <p className="admin__empty">No revenue yet</p>
                ) : (
                  <div className="admin__pie-wrap">
                    <svg viewBox="0 0 200 200" className="admin__pie">
                      {(() => {
                        const regPct = stats.totalRevenue > 0 ? stats.registrationRevenue / stats.totalRevenue : 0
                        const regAngle = regPct * 360
                        const regRad = (regAngle - 90) * Math.PI / 180
                        const largeReg = regAngle > 180 ? 1 : 0
                        const regX = 100 + 80 * Math.cos(regRad)
                        const regY = 100 + 80 * Math.sin(regRad)

                        if (regPct === 1) {
                          return <circle cx="100" cy="100" r="80" fill="var(--color-primary)" />
                        }
                        if (regPct === 0) {
                          return <circle cx="100" cy="100" r="80" fill="var(--color-accent)" />
                        }

                        return (
                          <>
                            <path d={`M100,100 L100,20 A80,80 0 ${largeReg},1 ${regX},${regY} Z`} fill="var(--color-primary)" />
                            <path d={`M100,100 L${regX},${regY} A80,80 0 ${1-largeReg},1 100,20 Z`} fill="var(--color-accent)" />
                          </>
                        )
                      })()}
                    </svg>
                    <div className="admin__pie-legend">
                      <div className="admin__pie-legend-item">
                        <span className="admin__pie-dot" style={{ background: 'var(--color-primary)' }} />
                        <span>Registrations — ${(stats.registrationRevenue / 100).toLocaleString()}</span>
                      </div>
                      <div className="admin__pie-legend-item">
                        <span className="admin__pie-dot" style={{ background: 'var(--color-accent)' }} />
                        <span>Sponsorships — ${(stats.sponsorRevenue / 100).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {dailyRegistrations.length > 0 && (
              <div className="admin__card">
                <h3 className="admin__card-title">Daily Registrations</h3>
                <div className="admin__chart">
                  {dailyRegistrations.map(({ date, count }) => (
                    <div key={date} className="admin__chart-col">
                      <div
                        className="admin__chart-bar"
                        style={{ height: `${(count / maxDaily) * 100}%` }}
                      />
                      <span className="admin__chart-label">{date.slice(5)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'invites' && (
          <InviteManager secret={secret} />
        )}

        {activeTab === 'links' && (
          <InviteLinkManager secret={secret} />
        )}

        {activeTab === 'campaigns' && (
          <CampaignManager secret={secret} />
        )}

        {activeTab === 'app push' && (
          <PushManager secret={secret} />
        )}

        {activeTab === 'contacts' && (
          <ContactManager contacts={contacts} secret={secret} onUpdate={refreshData} />
        )}

        {activeTab === 'speakers' && <SpeakerManager secret={secret} />}

        {activeTab === 'sponsors' && (
          <SponsorManager sponsors={sponsors} secret={secret} onUpdate={refreshData} />
        )}

        {activeTab === 'waitlist' && (
          <div className="admin__card">
            <div className="admin__card-header">
              <h3 className="admin__card-title">Waitlist Subscribers ({waitlist.length})</h3>
              <button
                className="admin__export"
                onClick={() => downloadCsv(
                  'heal-from-within-waitlist.csv',
                  ['Name', 'Email', 'Coming as', 'Source', 'Date'],
                  waitlist.map((w) => [
                    w.name,
                    w.email,
                    audienceLabel(w.audience),
                    w.source,
                    new Date(w.createdAt).toISOString(),
                  ])
                )}
                disabled={waitlist.length === 0}
              >
                Export CSV
              </button>
            </div>
            {waitlist.length === 0 ? (
              <p className="admin__empty">No waitlist signups yet</p>
            ) : (
              <div className="admin__table-wrap">
                <table className="admin__table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Coming as</th>
                      <th>Source</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {waitlist.map((w) => (
                      <tr key={w.id}>
                        <td>{w.name}</td>
                        <td>{w.email}</td>
                        <td>{audienceLabel(w.audience)}</td>
                        <td>{w.source}</td>
                        <td>{new Date(w.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'lounge' && (
          <LoungeManager secret={secret} />
        )}

        {activeTab === 'shop' && (
          <MerchManager secret={secret} />
        )}

        {activeTab === 'dinner' && (
          <DinnerRsvps
            rows={pepmed?.dinnerRsvps}
            loading={!pepmed && !pepmedError}
            error={pepmedError}
          />
        )}

        {activeTab === 'hearing' && (
          <HearingSignups
            rows={pepmed?.hearingSignups}
            loading={!pepmed && !pepmedError}
            error={pepmedError}
          />
        )}

      </div>
    </div>
  )
}

// The first conference's prices, kept for reading its inquiries.
const TIER_PRICES = { Platinum: '$25,000', Gold: '$15,000', Silver: '$7,500' }
const STATUS_FLOW = ['new', 'contacted', 'invoiced', 'paid']

function SponsorManager({ sponsors, secret, onUpdate }) {
  const [selected, setSelected] = useState(null)
  const [actionLoading, setActionLoading] = useState('')
  const [emailNote, setEmailNote] = useState('')
  const [actionError, setActionError] = useState('')

  // Answers whether it worked, so a message that did not go out stays in the box.
  async function handleAction(id, action, note) {
    setActionLoading(action)
    setActionError('')
    try {
      const response = await fetch('/api/admin/sponsors', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${secret}`,
        },
        body: JSON.stringify({ id, action, note }),
      })
      if (!response.ok) {
        const json = await response.json().catch(() => ({}))
        setActionError(json.error || 'That did not work. Please try again.')
        return false
      }
      await onUpdate()
      const status = action === 'send-email' ? 'contacted' : note
      setSelected((prev) => (prev ? { ...prev, status } : null))
      return true
    } catch {
      setActionError('Could not reach the server. Please try again.')
      return false
    } finally {
      setActionLoading('')
    }
  }

  return (
    <div className="admin__sponsor-layout">
      <div className="admin__card">
        <h3 className="admin__card-title">Sponsor Inquiries ({sponsors.length})</h3>
        {sponsors.length === 0 ? (
          <p className="admin__empty">No sponsor inquiries yet</p>
        ) : (
          <div className="admin__sponsor-list">
            {sponsors.map((s) => (
              <div
                key={s.id}
                className={`admin__sponsor-row ${selected?.id === s.id ? 'admin__sponsor-row--active' : ''}`}
                onClick={() => setSelected(s)}
              >
                <div className="admin__sponsor-row-main">
                  <strong>{s.companyName}</strong>
                  <span>{s.contactName}</span>
                </div>
                <div className="admin__sponsor-row-meta">
                  <span className={`admin__status admin__status--${s.status}`}>{s.status}</span>
                  <span className="admin__sponsor-tier">{s.tier}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <div className="admin__card admin__sponsor-detail">
          <div className="admin__sponsor-detail-header">
            <h3 className="admin__card-title">{selected.companyName}</h3>
            <button className="admin__sponsor-close" onClick={() => setSelected(null)}>×</button>
          </div>

          <div className="admin__sponsor-info">
            <div className="admin__sponsor-info-row">
              <span className="admin__sponsor-info-label">Contact</span>
              <span>{selected.contactName}</span>
            </div>
            <div className="admin__sponsor-info-row">
              <span className="admin__sponsor-info-label">Email</span>
              <a href={`mailto:${selected.email}`}>{selected.email}</a>
            </div>
            {selected.phone && (
              <div className="admin__sponsor-info-row">
                <span className="admin__sponsor-info-label">Phone</span>
                <span>{selected.phone}</span>
              </div>
            )}
            <div className="admin__sponsor-info-row">
              <span className="admin__sponsor-info-label">Tier</span>
              <span>{selected.tier} — {TIER_PRICES[selected.tier] || 'Custom'}</span>
            </div>
            <div className="admin__sponsor-info-row">
              <span className="admin__sponsor-info-label">Status</span>
              <span className={`admin__status admin__status--${selected.status}`}>{selected.status}</span>
            </div>
            <div className="admin__sponsor-info-row">
              <span className="admin__sponsor-info-label">Date</span>
              <span>{new Date(selected.createdAt).toLocaleDateString()}</span>
            </div>
            {selected.message && (
              <div className="admin__sponsor-info-row admin__sponsor-info-row--full">
                <span className="admin__sponsor-info-label">Message</span>
                <p>{selected.message}</p>
              </div>
            )}
          </div>

          <div className="admin__sponsor-pipeline">
            <span className="admin__sponsor-info-label">Pipeline</span>
            <div className="admin__pipeline">
              {STATUS_FLOW.map((s, i) => (
                <div key={s} className={`admin__pipeline-step ${STATUS_FLOW.indexOf(selected.status) >= i ? 'admin__pipeline-step--done' : ''}`}>
                  <div className="admin__pipeline-dot" />
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="admin__sponsor-actions">
            <span className="admin__sponsor-info-label">Actions</span>

            <div className="admin__email-compose">
              <span className="admin__sponsor-info-label">Send Email</span>
              <textarea
                className="admin__email-textarea"
                rows={4}
                placeholder="Write your message here..."
                value={emailNote}
                onChange={(e) => setEmailNote(e.target.value)}
              />
              {emailNote.trim() && (
                <div className="admin__email-preview">
                  <span className="admin__sponsor-info-label">Preview</span>
                  <div className="admin__email-preview-box">
                    <p className="admin__email-preview-meta">To: {selected.email}</p>
                    <p className="admin__email-preview-meta">Subject: {FOLLOW_UP_SUBJECT}</p>
                    <hr className="admin__email-preview-hr" />
                    <p className="admin__email-preview-greeting">Dear {selected.contactName},</p>
                    <p className="admin__email-preview-body">{emailNote}</p>
                    <p className="admin__email-preview-sign">{FOLLOW_UP_SIGN_OFF.map((line) => <span key={line}>{line}<br /></span>)}</p>
                  </div>
                </div>
              )}
              <button
                className="admin__action-btn"
                onClick={async () => { if (await handleAction(selected.id, 'send-email', emailNote)) setEmailNote('') }}
                disabled={actionLoading === 'send-email' || !emailNote.trim()}
              >
                {actionLoading === 'send-email' ? 'Sending...' : 'Send Email'}
              </button>
            </div>

            {actionError && <p className="admin__notice admin__notice--error" role="alert">{actionError}</p>}

            {/* No payment link button: Austin's sponsorship prices are not set.
                The route refuses it too, see /api/admin/sponsors. */}

            {selected.status !== 'paid' && (
              <div className="admin__status-update">
                <span className="admin__sponsor-info-label">Update Status</span>
                <div className="admin__status-btns">
                  {STATUS_FLOW.map((s) => (
                    <button
                      key={s}
                      className={`admin__status-btn ${selected.status === s ? 'admin__status-btn--current' : ''}`}
                      onClick={() => handleAction(selected.id, 'update-status', s)}
                      disabled={selected.status === s}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function ContactManager({ contacts, secret, onUpdate }) {
  const [selected, setSelected] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [actionLoading, setActionLoading] = useState('')
  const [actionError, setActionError] = useState('')

  async function handleAction(id, action, message) {
    setActionLoading(action)
    setActionError('')
    const response = await fetch('/api/admin/contacts', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({ id, action, message }),
    }).catch(() => null)
    setActionLoading('')
    // The reply stays in the box, so it can be sent again or copied.
    if (!response?.ok) {
      const result = await response?.json().catch(() => null)
      setActionError(result?.error || 'That did not go through. Please try again.')
      return
    }
    if (action === 'delete') setSelected(null)
    if (action === 'reply') setReplyText('')
    await onUpdate()
  }

  return (
    <div className="admin__sponsor-layout">
      <div className="admin__card">
        <h3 className="admin__card-title">Messages ({contacts.length})</h3>
        {contacts.length === 0 ? (
          <p className="admin__empty">No messages yet</p>
        ) : (
          <div className="admin__sponsor-list">
            {contacts.map((c) => (
              <div
                key={c.id}
                className={`admin__sponsor-row ${selected?.id === c.id ? 'admin__sponsor-row--active' : ''}`}
                onClick={() => { setSelected(c); setActionError('') }}
              >
                <div className="admin__sponsor-row-main">
                  <strong>{c.name}</strong>
                  <span>{c.message ? (c.message.length > 50 ? c.message.slice(0, 50) + '...' : c.message) : 'No message'}</span>
                </div>
                <div className="admin__sponsor-row-meta">
                  <span className={`admin__status admin__status--${c.status || 'new'}`}>{c.status || 'new'}</span>
                  <span className="admin__sponsor-tier">{new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <div className="admin__card admin__sponsor-detail">
          <div className="admin__sponsor-detail-header">
            <h3 className="admin__card-title">{selected.name}</h3>
            <button className="admin__sponsor-close" onClick={() => setSelected(null)}>×</button>
          </div>

          <div className="admin__sponsor-info">
            <div className="admin__sponsor-info-row">
              <span className="admin__sponsor-info-label">Email</span>
              <a href={`mailto:${selected.email}`}>{selected.email}</a>
            </div>
            {selected.organization && (
              <div className="admin__sponsor-info-row">
                <span className="admin__sponsor-info-label">Organization</span>
                <span>{selected.organization}</span>
              </div>
            )}
            <div className="admin__sponsor-info-row">
              <span className="admin__sponsor-info-label">Date</span>
              <span>{new Date(selected.createdAt).toLocaleDateString()}</span>
            </div>
            {selected.message && (
              <div className="admin__sponsor-info-row admin__sponsor-info-row--full">
                <span className="admin__sponsor-info-label">Message</span>
                <p>{selected.message}</p>
              </div>
            )}
          </div>

          <div className="admin__sponsor-actions">
            <div className="admin__email-compose">
              <span className="admin__sponsor-info-label">Reply</span>
              <textarea
                className="admin__email-textarea"
                rows={4}
                placeholder="Write your reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              {replyText.trim() && (
                <div className="admin__email-preview">
                  <span className="admin__sponsor-info-label">Preview</span>
                  <div className="admin__email-preview-box">
                    <p className="admin__email-preview-meta">To: {selected.email}</p>
                    <p className="admin__email-preview-meta">Subject: Re: your message to Heal From Within</p>
                    <hr className="admin__email-preview-hr" />
                    <p className="admin__email-preview-greeting">Dear {selected.name},</p>
                    <p className="admin__email-preview-body">{replyText}</p>
                    <p className="admin__email-preview-sign">Best regards,<br />The Heal From Within team</p>
                  </div>
                </div>
              )}
              <button
                className="admin__action-btn admin__action-btn--primary"
                onClick={() => handleAction(selected.id, 'reply', replyText)}
                disabled={actionLoading === 'reply' || !replyText.trim()}
              >
                {actionLoading === 'reply' ? 'Sending...' : 'Send Reply'}
              </button>
            </div>

            {actionError && <p className="admin__notice admin__notice--error" role="alert">{actionError}</p>}

            <button
              className="admin__action-btn admin__action-btn--danger"
              onClick={() => handleAction(selected.id, 'delete')}
              disabled={actionLoading === 'delete'}
            >
              {actionLoading === 'delete' ? 'Deleting...' : 'Delete Message'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
