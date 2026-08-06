'use client'

import { useState, useEffect, useCallback } from 'react'
import { formatCode } from '@/lib/invite-format'

// Cutting and tracking invitation codes.
//
// Each code is normally good for one registration and can be revoked on its
// own — which the single shared SPECIAL_INVITE_CODE never could. Anything
// still holding that shared code is called out at the top, because while it
// stays set it is an unlimited free ticket for anyone who has seen it.

function statusOf(code) {
  if (code.disabledAt) return { label: 'revoked', kind: 'revoked' }
  if (code.expiresAt && new Date(code.expiresAt) <= new Date()) return { label: 'expired', kind: 'expired' }
  if (code.usedCount >= code.maxUses) return { label: 'used', kind: 'used' }
  return { label: 'available', kind: 'available' }
}

export default function InviteManager({ secret }) {
  const [codes, setCodes] = useState([])
  const [legacyActive, setLegacyActive] = useState(false)
  const [loading, setLoading] = useState(true)
  const [label, setLabel] = useState('')
  const [count, setCount] = useState(1)
  const [maxUses, setMaxUses] = useState(1)
  const [creating, setCreating] = useState(false)
  const [justCreated, setJustCreated] = useState([])
  const [copied, setCopied] = useState('')

  const auth = { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' }

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/admin/invites', { headers: auth })
    const data = await res.json().catch(() => ({}))
    setCodes(data.codes || [])
    setLegacyActive(Boolean(data.legacySharedCodeActive))
    setLoading(false)
  }, [secret])

  useEffect(() => { load() }, [load])

  async function handleCreate(e) {
    e.preventDefault()
    setCreating(true)
    const res = await fetch('/api/admin/invites', {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ label, count, maxUses }),
    })
    const data = await res.json().catch(() => ({}))
    setJustCreated(data.created || [])
    setLabel('')
    setCount(1)
    setMaxUses(1)
    setCreating(false)
    await load()
  }

  async function toggle(code) {
    await fetch('/api/admin/invites', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ id: code.id, disabled: !code.disabledAt }),
    })
    await load()
  }

  function copy(text) {
    navigator.clipboard.writeText(text)
    setCopied(text)
    setTimeout(() => setCopied(''), 1500)
  }

  const available = codes.filter((c) => statusOf(c).kind === 'available').length

  return (
    <div className="admin__card">
      <div className="admin__card-header">
        <h3 className="admin__card-title">
          Invitation Codes ({available} available of {codes.length})
        </h3>
        <button
          className="admin__export"
          onClick={() => {
            const rows = [['Code', 'For', 'Status', 'Used', 'Redeemed by']]
              .concat(codes.map((c) => [
                formatCode(c.code),
                c.label || '',
                statusOf(c).label,
                `${c.usedCount}/${c.maxUses}`,
                c.redemptions.map((r) => `${r.firstName} ${r.lastName} <${r.email}>`).join('; '),
              ]))
            const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
            const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
            const a = document.createElement('a')
            a.href = url
            a.download = 'pepmed-invite-codes.csv'
            a.click()
            URL.revokeObjectURL(url)
          }}
          disabled={codes.length === 0}
        >
          Export CSV
        </button>
      </div>

      {legacyActive && (
        <p className="admin__invite-warning">
          The old shared invitation code (SPECIAL_INVITE_CODE) is still active. It has no use
          limit and no expiry, and anyone who has ever seen it can register free. Once the
          guests holding it have registered, remove that environment variable in Vercel —
          the codes below replace it.
        </p>
      )}

      <form className="admin__invite-form" onSubmit={handleCreate}>
        <input
          className="admin__invite-input"
          placeholder="Who is this for? (e.g. Dr. Jane Smith, keynote guest)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <label className="admin__invite-field">
          <span>How many</span>
          <input type="number" min="1" max="50" value={count}
            onChange={(e) => setCount(e.target.value)} />
        </label>
        <label className="admin__invite-field">
          <span>Uses each</span>
          <input type="number" min="1" value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)} />
        </label>
        <button className="admin__invite-create" type="submit" disabled={creating}>
          {creating ? 'Creating…' : 'Create codes'}
        </button>
      </form>

      {justCreated.length > 0 && (
        <div className="admin__invite-fresh">
          <p className="admin__invite-fresh-title">
            New {justCreated.length === 1 ? 'code' : 'codes'} — send {justCreated.length === 1 ? 'this' : 'these'} to your {justCreated.length === 1 ? 'guest' : 'guests'}:
          </p>
          {justCreated.map((c) => (
            <button key={c.id} className="admin__invite-chip" onClick={() => copy(formatCode(c.code))}>
              <code>{formatCode(c.code)}</code>
              <span>{copied === formatCode(c.code) ? 'copied' : 'copy'}</span>
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p className="admin__empty">Loading…</p>
      ) : codes.length === 0 ? (
        <p className="admin__empty">No invitation codes yet</p>
      ) : (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th>Code</th>
                <th>For</th>
                <th>Status</th>
                <th>Used</th>
                <th>Redeemed by</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {codes.map((c) => {
                const status = statusOf(c)
                return (
                  <tr key={c.id}>
                    <td>
                      <button className="admin__invite-copy" onClick={() => copy(formatCode(c.code))}>
                        <code>{formatCode(c.code)}</code>
                        {copied === formatCode(c.code) && <span> ✓</span>}
                      </button>
                    </td>
                    <td>{c.label || <span className="admin__muted">—</span>}</td>
                    <td><span className={`admin__status admin__status--${status.kind}`}>{status.label}</span></td>
                    <td>{c.usedCount}/{c.maxUses}</td>
                    <td>
                      {c.redemptions.length === 0
                        ? <span className="admin__muted">—</span>
                        : c.redemptions.map((r) => (
                            <div key={r.id}>{r.firstName} {r.lastName} <span className="admin__muted">{r.email}</span></div>
                          ))}
                    </td>
                    <td>
                      <button className="admin__invite-toggle" onClick={() => toggle(c)}>
                        {c.disabledAt ? 'Restore' : 'Revoke'}
                      </button>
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
