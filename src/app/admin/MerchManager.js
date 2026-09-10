'use client'

import { useState, useEffect, useCallback } from 'react'
import { downloadCsv } from '@/lib/csv'
import { MERCH_PRODUCTS, ONE_SIZE, formatMerchPrice, formatSize, getProduct } from '@/lib/merch'

// Pop-up shop orders. The shop staff work from this list at the counter:
// find the pickup code the attendee reads out, hand over the items, mark it
// collected. Stock on the shelf is the catalog minus paid and in-progress
// orders — the same number the storefront shows.

const when = (value) => new Date(value).toLocaleString('en-US', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York',
})

const lineLabel = (item) => {
  const p = getProduct(item.productId)
  const size = formatSize(item.size)
  return `${p ? `${p.label} (${p.colour})` : item.productId}${size ? ` ${size}` : ''} × ${item.quantity}`
}

const FILTERS = [
  { id: 'paid', label: 'Paid' },
  { id: 'to-collect', label: 'To collect' },
  { id: 'collected', label: 'Collected' },
  { id: 'pending', label: 'Unpaid' },
  { id: 'all', label: 'All' },
]

function matches(order, filter) {
  switch (filter) {
    case 'paid': return order.paymentStatus === 'paid'
    case 'to-collect': return order.paymentStatus === 'paid' && !order.pickedUpAt
    case 'collected': return Boolean(order.pickedUpAt)
    case 'pending': return order.paymentStatus !== 'paid'
    default: return true
  }
}

export default function MerchManager({ secret }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [filter, setFilter] = useState('to-collect')
  const [search, setSearch] = useState('')

  const auth = { Authorization: `Bearer ${secret}` }

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/merch', { headers: auth })
      if (!res.ok) throw new Error('Could not load orders.')
      setData(await res.json())
      setError('')
    } catch (err) {
      setError(err.message)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secret])

  useEffect(() => { load() }, [load])

  async function setPickedUp(order, pickedUp) {
    setBusy(order.id)
    try {
      const res = await fetch(`/api/admin/merch/${order.id}`, {
        method: 'PATCH',
        headers: { ...auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({ pickedUp }),
      })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || 'Could not update the order.')
      }
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  async function remove(order) {
    if (!confirm(`Remove ${order.firstName} ${order.lastName}'s unpaid order ${order.pickupCode}? This frees the stock.`)) return
    setBusy(order.id)
    try {
      const res = await fetch(`/api/admin/merch/${order.id}`, { method: 'DELETE', headers: auth })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || 'Could not remove the order.')
      }
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  const orders = data?.orders || []
  const needle = search.trim().toLowerCase()
  const rows = orders
    .filter((o) => matches(o, filter))
    .filter((o) => !needle
      || o.pickupCode.toLowerCase().includes(needle)
      || `${o.firstName} ${o.lastName}`.toLowerCase().includes(needle)
      || o.email.toLowerCase().includes(needle))

  const paid = orders.filter((o) => o.paymentStatus === 'paid')
  const revenue = paid.reduce((sum, o) => sum + o.amount, 0)
  const toCollect = paid.filter((o) => !o.pickedUpAt).length

  function exportCsv() {
    downloadCsv(
      `pepmed-shop-orders-${filter}.csv`,
      ['Pickup code', 'Status', 'Collected', 'First Name', 'Last Name', 'Email', 'Phone', 'Items', 'Total', 'Ordered (ET)'],
      rows.map((o) => [
        o.pickupCode, o.paymentStatus, o.pickedUpAt ? when(o.pickedUpAt) : '', o.firstName, o.lastName,
        o.email, o.phone || '', o.items.map(lineLabel).join('; '), formatMerchPrice(o.amount), when(o.createdAt),
      ]),
    )
  }

  return (
    <div className="admin__card">
      <div className="admin__card-header">
        <h3 className="admin__card-title">Pop-Up Shop ({rows.length})</h3>
        <button className="admin__export" onClick={exportCsv} disabled={!rows.length}>
          Export CSV
        </button>
      </div>
      <span className="admin__card-note">
        Orders paid online at /store · attendees show the pickup code at the shop · mark each one collected as it goes out.
      </span>

      {data && (
        <div className="admin__stats" style={{ marginTop: 20 }}>
          <div className="admin__stat">
            <span className="admin__stat-label">Paid orders</span>
            <span className="admin__stat-value">{paid.length}</span>
          </div>
          <div className="admin__stat">
            <span className="admin__stat-label">Awaiting pickup</span>
            <span className="admin__stat-value">{toCollect}</span>
          </div>
          <div className="admin__stat">
            <span className="admin__stat-label">Revenue</span>
            <span className="admin__stat-value">{formatMerchPrice(revenue)}</span>
          </div>
        </div>
      )}

      {data && (
        <div className="admin__table-wrap" style={{ marginTop: 20 }}>
          <table className="admin__table">
            <thead>
              <tr>
                <th>On the shelf</th>
                {['S', 'M', 'L', 'XL'].map((s) => <th key={s}>{s}</th>)}
                <th>One size</th>
              </tr>
            </thead>
            <tbody>
              {MERCH_PRODUCTS.map((p) => (
                <tr key={p.id}>
                  <td>{p.label} <span className="admin__muted">({p.colour})</span></td>
                  {['S', 'M', 'L', 'XL'].map((s) => (
                    <td key={s}>{p.sizes ? `${data.remaining[p.id]?.[s] ?? 0} / ${p.stock[s]}` : '—'}</td>
                  ))}
                  <td>{p.sizes ? '—' : `${data.remaining[p.id]?.[ONE_SIZE] ?? 0} / ${p.stock[ONE_SIZE]}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, margin: '20px 0 12px', flexWrap: 'wrap', alignItems: 'center' }}>
        {FILTERS.map((f) => (
          <button
            key={f.id}
            className={`admin__action-btn ${filter === f.id ? 'admin__action-btn--primary' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
        <input
          className="admin__input"
          style={{ marginLeft: 'auto', maxWidth: 260 }}
          placeholder="Pickup code, name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <p className="admin__notice admin__notice--error">{error}</p>}
      {!data && !error && <p className="admin__empty">Loading…</p>}
      {data && !rows.length && <p className="admin__empty">No orders here.</p>}

      {rows.length > 0 && (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Ordered</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td><strong style={{ fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' }}>{o.pickupCode}</strong></td>
                  <td title={o.email}>{o.firstName} {o.lastName}<br /><span className="admin__muted">{o.email}</span></td>
                  <td>{o.items.map((i) => <div key={i.id}>{lineLabel(i)}</div>)}</td>
                  <td>{formatMerchPrice(o.amount)}</td>
                  <td>
                    <span className={`admin__status admin__status--${o.paymentStatus === 'paid' ? 'paid' : 'pending'}`}>
                      {o.paymentStatus}
                    </span>
                    {o.pickedUpAt && <div className="admin__muted">collected {when(o.pickedUpAt)}</div>}
                    {o.paymentStatus === 'paid' && !o.confirmationSentAt && <div className="admin__muted">email unsent</div>}
                  </td>
                  <td>{when(o.createdAt)}</td>
                  <td>
                    {o.paymentStatus === 'paid' ? (
                      <button
                        className={`admin__action-btn ${o.pickedUpAt ? '' : 'admin__action-btn--primary'}`}
                        onClick={() => setPickedUp(o, !o.pickedUpAt)}
                        disabled={busy === o.id}
                      >
                        {o.pickedUpAt ? 'Undo pickup' : 'Mark collected'}
                      </button>
                    ) : (
                      <button
                        className="admin__action-btn admin__action-btn--danger"
                        onClick={() => remove(o)}
                        disabled={busy === o.id}
                      >
                        Remove
                      </button>
                    )}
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
