'use client'

import { useState, useEffect, useCallback } from 'react'
import { inviteOnlyTickets } from '@/lib/tickets'
import { parseDomains, describeDomains } from '@/lib/invite-domains'

// Minting and tracking invitation links.
//
// A link is a URL that seats a capped number of people for free, gated on the
// domain of their own email address. It exists for guests who cannot legally
// pay or accept a discount — Capitol Hill staff — and is built to be reused:
// the next event gets a new link from this form, not a new deploy.
//
// The two live settings (the cap, and which email domains qualify) stay
// editable after a link has been sent, because the answers to those questions
// arrive from the client after the link is already in people's inboxes.

const TICKETS = inviteOnlyTickets()

// What a new link is set to before anyone touches the dropdown. The links
// being cut right now are for government guests on day one; "Special Invite"
// is the older typed-code tier and would quietly comp both days.
const DEFAULT_TICKET = TICKETS.find((t) => t.id === 'gov-day-one')?.id || TICKETS[0]?.id || ''

function statusOf(link) {
  if (link.disabledAt) return { label: 'revoked', kind: 'revoked' }
  if (link.expiresAt && new Date(link.expiresAt) <= new Date()) return { label: 'expired', kind: 'expired' }
  if (link.usedCount >= link.maxUses) return { label: 'full', kind: 'used' }
  return { label: 'open', kind: 'available' }
}

export default function InviteLinkManager({ secret }) {
  const [links, setLinks] = useState([])
  const [baseUrl, setBaseUrl] = useState('')
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState('')

  const [label, setLabel] = useState('')
  const [linkPath, setLinkPath] = useState('')
  const [capacity, setCapacity] = useState(50)
  const [domains, setDomains] = useState('.gov')
  const [ticketType, setTicketType] = useState(DEFAULT_TICKET)
  const [headline, setHeadline] = useState('')
  const [logo, setLogo] = useState('')
  const [createError, setCreateError] = useState('')
  const [creating, setCreating] = useState(false)
  const [justCreated, setJustCreated] = useState(null)

  // Which row is open for editing, and the draft values in it.
  const [editing, setEditing] = useState(null)
  const [draft, setDraft] = useState({})
  const [editError, setEditError] = useState('')

  const auth = { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' }

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/admin/invite-links', { headers: auth })
    const data = await res.json().catch(() => ({}))
    setLinks(data.links || [])
    setBaseUrl(data.baseUrl || '')
    setLoading(false)
  }, [secret])

  useEffect(() => { load() }, [load])

  function urlFor(link) {
    return `${baseUrl || ''}/invite/${link.linkPath}`
  }

  function copy(text) {
    navigator.clipboard.writeText(text)
    setCopied(text)
    setTimeout(() => setCopied(''), 1500)
  }

  async function handleCreate(e) {
    e.preventDefault()
    setCreating(true)
    setCreateError('')
    setJustCreated(null)

    // The finally clause is what un-sticks the button when the fetch itself
    // rejects — otherwise a network blip disables it for good.
    try {
      const res = await fetch('/api/admin/invite-links', {
        method: 'POST',
        headers: auth,
        body: JSON.stringify({ label, linkPath, capacity, domains, ticketType, headline, logo }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        // Leave the form filled so a rejected address can be corrected.
        setCreateError(data.error || 'Could not create the link.')
        return
      }

      setJustCreated(data.url || urlFor(data.link))
      setLabel('')
      setLinkPath('')
      setHeadline('')
      setLogo('')
      await load()
    } catch {
      setCreateError('Could not reach the server. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  async function patch(body) {
    setEditError('')
    const res = await fetch('/api/admin/invite-links', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify(body),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setEditError(data.error || 'Could not save that change.')
      return false
    }
    await load()
    return true
  }

  function startEdit(link) {
    setEditError('')
    setEditing(link.id)
    setDraft({
      capacity: link.maxUses,
      domains: link.requiredDomains || '',
      ticketType: link.ticketType || DEFAULT_TICKET,
    })
  }

  async function saveEdit(link) {
    const saved = await patch({ id: link.id, ...draft })
    if (saved) setEditing(null)
  }

  const open = links.filter((l) => statusOf(l).kind === 'available').length
  const seatsTaken = links.reduce((sum, l) => sum + l.usedCount, 0)

  return (
    <div className="admin__card">
      <div className="admin__card-header">
        <h3 className="admin__card-title">
          Invitation Links ({open} open of {links.length} · {seatsTaken} claimed)
        </h3>
      </div>

      <p className="admin__link-hint">
        A link registers people for free without a code and without payment. Anyone holding the
        URL can use it until the cap is reached, so the email-domain rule is what keeps it to the
        intended audience — leave it set unless you mean the link to be open to anyone.
      </p>

      <form className="admin__invite-form" onSubmit={handleCreate}>
        <input
          className="admin__invite-input"
          placeholder="Who is this for? (e.g. Capitol Hill staff — day one)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <label className="admin__invite-field admin__invite-field--wide">
          <span>Address</span>
          <div className="admin__link-path">
            <span className="admin__link-prefix">{baseUrl || ''}/invite/</span>
            <input
              type="text"
              placeholder="capitol-hill"
              value={linkPath}
              onChange={(e) => setLinkPath(e.target.value)}
            />
          </div>
        </label>
        <label className="admin__invite-field">
          <span>Capacity</span>
          <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
        </label>
        <label className="admin__invite-field">
          <span>Email domains</span>
          <input
            type="text"
            className="admin__link-domains"
            placeholder=".gov"
            value={domains}
            onChange={(e) => setDomains(e.target.value)}
          />
        </label>
        <label className="admin__invite-field">
          <span>Registration type</span>
          <select
            className="admin__link-select"
            value={ticketType}
            onChange={(e) => setTicketType(e.target.value)}
          >
            {TICKETS.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
        </label>
        <input
          className="admin__invite-input"
          placeholder="Page headline (optional — defaults to “You're Invited”)"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
        />
        <input
          className="admin__invite-input"
          placeholder="Logo path (optional, e.g. /images/sponsors/ivim-mark.svg)"
          value={logo}
          onChange={(e) => setLogo(e.target.value)}
        />
        <button className="admin__invite-create" type="submit" disabled={creating}>
          {creating ? 'Creating…' : 'Create link'}
        </button>
      </form>

      {createError && <p className="admin__invite-warning">{createError}</p>}

      {justCreated && (
        <div className="admin__invite-fresh">
          <p className="admin__invite-fresh-title">New invitation link — send this to your guests:</p>
          <button className="admin__invite-chip" onClick={() => copy(justCreated)}>
            <code>{justCreated}</code>
            <span>{copied === justCreated ? 'copied' : 'copy'}</span>
          </button>
        </div>
      )}

      {editError && <p className="admin__invite-warning">{editError}</p>}

      {loading ? (
        <p className="admin__empty">Loading…</p>
      ) : links.length === 0 ? (
        <p className="admin__empty">No invitation links yet</p>
      ) : (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th>Link</th>
                <th>For</th>
                <th>Registration</th>
                <th>Eligible</th>
                <th>Claimed</th>
                <th>Status</th>
                <th>Registered</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {links.map((link) => {
                const status = statusOf(link)
                const url = urlFor(link)
                const isEditing = editing === link.id
                const ticket = TICKETS.find((t) => t.id === link.ticketType)

                return (
                  <tr key={link.id}>
                    <td>
                      <button className="admin__invite-copy" onClick={() => copy(url)}>
                        <code>/invite/{link.linkPath}</code>
                        {copied === url && <span> ✓</span>}
                      </button>
                    </td>
                    <td>
                      {link.logo && <img className="admin__invite-logo" src={link.logo} alt="" />}
                      {link.label || <span className="admin__muted">—</span>}
                    </td>
                    <td>
                      {isEditing ? (
                        <select
                          className="admin__link-select"
                          value={draft.ticketType}
                          onChange={(e) => setDraft({ ...draft, ticketType: e.target.value })}
                        >
                          {TICKETS.map((t) => (
                            <option key={t.id} value={t.id}>{t.label}</option>
                          ))}
                        </select>
                      ) : (
                        ticket?.label || link.ticketType || <span className="admin__muted">—</span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="text"
                          className="admin__link-domains"
                          value={draft.domains}
                          onChange={(e) => setDraft({ ...draft, domains: e.target.value })}
                        />
                      ) : link.requiredDomains ? (
                        describeDomains(parseDomains(link.requiredDomains))
                      ) : (
                        <span className="admin__muted">anyone</span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          min={link.usedCount || 1}
                          className="admin__link-capacity"
                          value={draft.capacity}
                          onChange={(e) => setDraft({ ...draft, capacity: e.target.value })}
                        />
                      ) : (
                        `${link.usedCount}/${link.maxUses}`
                      )}
                    </td>
                    <td><span className={`admin__status admin__status--${status.kind}`}>{status.label}</span></td>
                    <td>
                      {link.redemptions.length === 0
                        ? <span className="admin__muted">—</span>
                        : link.redemptions.map((r) => (
                            <div key={r.id}>{r.firstName} {r.lastName} <span className="admin__muted">{r.email}</span></div>
                          ))}
                    </td>
                    <td className="admin__link-actions">
                      {isEditing ? (
                        <>
                          <button className="admin__invite-toggle" onClick={() => saveEdit(link)}>Save</button>
                          <button className="admin__invite-toggle" onClick={() => setEditing(null)}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="admin__invite-toggle" onClick={() => startEdit(link)}>Edit</button>
                          <button
                            className="admin__invite-toggle"
                            onClick={() => patch({ id: link.id, disabled: !link.disabledAt })}
                          >
                            {link.disabledAt ? 'Restore' : 'Revoke'}
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
