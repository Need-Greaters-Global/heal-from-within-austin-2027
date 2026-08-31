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
  // Blank = comp code; a number = percent-off discount code.
  const [percentOff, setPercentOff] = useState('')
  // Optional memorable code (e.g. EmpowerPeptide) instead of a generated one.
  const [customCode, setCustomCode] = useState('')
  // Optional sponsor logo path (e.g. /images/sponsors/ivim-mark.svg).
  const [logo, setLogo] = useState('')
  const [createError, setCreateError] = useState('')
  const [creating, setCreating] = useState(false)
  // Per-row logo editing state, keyed by code id.
  const [logoError, setLogoError] = useState({})
  const [logoSaving, setLogoSaving] = useState('')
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
    setCreateError('')

    // The finally clause is what un-sticks the Create button when the fetch
    // itself rejects — otherwise a network blip disables it for good.
    try {
      const res = await fetch('/api/admin/invites', {
        method: 'POST',
        headers: auth,
        body: JSON.stringify({
          label,
          // The count input locks to 1 while a custom code is typed; send
          // what the admin sees, not the stale batch size behind it.
          count: customCode.trim() ? 1 : count,
          maxUses,
          percentOff,
          customCode,
          logo,
        }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        // Leave the form filled so a rejected custom code can be corrected.
        setCreateError(data.error || 'Could not create the code.')
        return
      }

      setJustCreated(data.created || [])
      setLabel('')
      setCount(1)
      setMaxUses(1)
      setPercentOff('')
      setCustomCode('')
      setLogo('')
      await load()
    } catch {
      setCreateError('Could not reach the server. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  async function toggle(code) {
    await fetch('/api/admin/invites', {
      method: 'PATCH',
      headers: auth,
      body: JSON.stringify({ id: code.id, disabled: !code.disabledAt }),
    })
    await load()
  }

  // Sponsor logos are set on codes that already exist far more often than at
  // the moment one is cut — a partner agrees the discount first and sends
  // artwork later. Saves on blur, and only when the value actually changed,
  // so tabbing through the table writes nothing.
  async function saveLogo(code, value) {
    const next = value.trim()
    if (next === (code.logo || '')) return

    setLogoError((prev) => ({ ...prev, [code.id]: '' }))
    setLogoSaving(code.id)
    try {
      const res = await fetch('/api/admin/invites', {
        method: 'PATCH',
        headers: auth,
        body: JSON.stringify({ id: code.id, logo: next }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setLogoError((prev) => ({ ...prev, [code.id]: data.error || 'Could not save the logo.' }))
        return
      }
      await load()
    } catch {
      setLogoError((prev) => ({ ...prev, [code.id]: 'Could not reach the server.' }))
    } finally {
      setLogoSaving('')
    }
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
            const rows = [['Code', 'For', 'Worth', 'Status', 'Used', 'Redeemed by']]
              .concat(codes.map((c) => [
                formatCode(c.code),
                c.label || '',
                c.percentOff ? `${c.percentOff}% off` : 'Comp',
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
          {/* A custom code is necessarily a single code, so the batch size
              locks to 1 while one is being typed. */}
          <input type="number" min="1" max="50"
            value={customCode.trim() ? 1 : count}
            disabled={Boolean(customCode.trim())}
            onChange={(e) => setCount(e.target.value)} />
        </label>
        <label className="admin__invite-field">
          <span>Uses each</span>
          <input type="number" min="1" value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)} />
        </label>
        <label className="admin__invite-field">
          <span>% off (blank = comp)</span>
          <input type="number" min="1" max="99" placeholder="—" value={percentOff}
            onChange={(e) => setPercentOff(e.target.value)} />
        </label>
        <input
          className="admin__invite-input"
          placeholder="Custom code (optional, e.g. EmpowerPeptide — otherwise random)"
          value={customCode}
          onChange={(e) => setCustomCode(e.target.value)}
        />
        <input
          className="admin__invite-input"
          placeholder="Logo path (optional, e.g. /images/sponsors/ivim-mark.svg)"
          value={logo}
          onChange={(e) => setLogo(e.target.value)}
        />
        <button className="admin__invite-create" type="submit" disabled={creating}>
          {creating ? 'Creating…' : 'Create codes'}
        </button>
      </form>

      {createError && <p className="admin__invite-warning">{createError}</p>}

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
                <th>Worth</th>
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
                    <td>
                      <div>
                        {c.logo && <img className="admin__invite-logo" src={c.logo} alt="" />}
                        {c.label || <span className="admin__muted">—</span>}
                      </div>
                      <input
                        // Re-keyed on the saved value so the field re-syncs
                        // after a save; a bare defaultValue would keep showing
                        // whatever was typed last.
                        key={`${c.id}:${c.logo || ''}`}
                        className="admin__invite-logo-input"
                        type="text"
                        defaultValue={c.logo || ''}
                        placeholder="/images/sponsors/…"
                        aria-label={`Sponsor logo path for code ${formatCode(c.code)}`}
                        disabled={logoSaving === c.id}
                        onBlur={(e) => saveLogo(c, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') e.currentTarget.blur()
                          if (e.key === 'Escape') { e.currentTarget.value = c.logo || ''; e.currentTarget.blur() }
                        }}
                      />
                      {logoError[c.id] && <p className="admin__invite-logo-error">{logoError[c.id]}</p>}
                    </td>
                    <td>{c.percentOff ? `${c.percentOff}% off` : 'Comp'}</td>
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
