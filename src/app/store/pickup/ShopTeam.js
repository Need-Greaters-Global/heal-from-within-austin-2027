'use client'

import { useState, useEffect, useCallback } from 'react'
import { formatMerchPrice, formatSize, getProduct } from '@/lib/merch'
import { PICKUP_FILTERS, pickupRows, pickupSummary } from '@/lib/shop-pickup'

// Booth flow: the attendee shows the receipt email (pickup code on it), the
// booth types the code, checks the name and items, hands the goods over and
// taps "Collected". The list refreshes itself so an order placed from the
// hall a minute ago is already here.

const STORAGE_KEY = 'pepmed-shop-team'
const REFRESH_MS = 30 * 1000

const when = (value) => new Date(value).toLocaleString('en-US', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York',
})

const lineLabel = (item) => {
  const p = getProduct(item.productId)
  const size = formatSize(item.size)
  return `${p ? `${p.label} (${p.colour})` : item.productId}${size ? ` · ${size}` : ''} × ${item.quantity}`
}

export default function ShopTeam() {
  const [password, setPassword] = useState('')
  const [authed, setAuthed] = useState(false)
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [filter, setFilter] = useState('to-collect')
  const [search, setSearch] = useState('')

  const load = useCallback(async (secret) => {
    const res = await fetch('/api/store/team', { headers: { Authorization: `Bearer ${secret}` }, cache: 'no-store' })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      throw new Error(json.error || 'Could not load the orders.')
    }
    const json = await res.json()
    setOrders(json.orders)
  }, [])

  useEffect(() => {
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
    setOrders(null)
  }

  async function setPickedUp(order, pickedUp) {
    setBusy(order.id)
    setError('')
    try {
      const res = await fetch('/api/store/team', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${password}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: order.id, pickedUp }),
      })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || 'Could not update the order.')
      }
      await load(password)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy('')
    }
  }

  if (!authed) {
    return (
      <div className="wl-team wl-team--login">
        <form className="wl-team__login" onSubmit={handleLogin}>
          <span className="wl-hero__label">PepMed 2026 · Pop-Up Shop</span>
          <h1 className="wl-team__title">PICKUP LIST</h1>
          <label className="wl-form__label" htmlFor="shop-team-password">Booth password</label>
          <input
            id="shop-team-password"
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

  const rows = pickupRows(orders, filter, search)
  const summary = pickupSummary(orders)

  return (
    <div className="wl-team">
      <header className="wl-team__header">
        <div>
          <span className="wl-hero__label">PepMed 2026 · Pop-Up Shop</span>
          <h1 className="wl-team__title">PICKUP LIST</h1>
        </div>
        <div className="wl-team__tools">
          <button type="button" className="wl-team__btn wl-team__btn--quiet" onClick={() => load(password).catch(() => {})}>Refresh</button>
          <button type="button" className="wl-team__btn wl-team__btn--quiet" onClick={logout}>Log out</button>
        </div>
      </header>

      <div className="wl-team__bar">
        <div className="shop-pickup__filters">
          {PICKUP_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`wl-day ${filter === f.id ? 'wl-day--active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              <span className="wl-day__label">{f.label}</span>
              <span className="wl-day__date">
                {f.id === 'to-collect' ? summary.toCollect : f.id === 'collected' ? summary.collected : summary.paid}
              </span>
            </button>
          ))}
        </div>
        <input
          className="wl-form__input wl-team__search shop-pickup__search"
          placeholder="Pickup code from the receipt, or a name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          autoCapitalize="characters"
          autoCorrect="off"
        />
      </div>

      <p className="wl-step__note">
        Ask for the receipt email and type its pickup code. Check the name and the items, hand them over, then tap
        Collected. Only paid orders appear here. New orders show up on their own within a minute.
      </p>

      {error && <p className="wl-form__error" role="alert">{error}</p>}
      {!orders && !error && <p className="wl-step__note">Loading…</p>}
      {orders && !rows.length && (
        <p className="wl-step__note">{search.trim() ? 'No paid order matches that. Check the code on the receipt, or search by name.' : 'Nothing here yet.'}</p>
      )}

      <div className="wl-team__rows">
        {rows.map((o) => (
          <div key={o.id} className={`shop-pickup__row ${o.pickedUpAt ? 'shop-pickup__row--done' : ''}`}>
            <div className="shop-pickup__code">{o.pickupCode}</div>
            <div className="wl-team__who">
              <strong>{o.firstName} {o.lastName}</strong>
              <span>{o.email}{o.phone ? ` · ${o.phone}` : ''}</span>
              <span>Ordered {when(o.createdAt)} · {formatMerchPrice(o.amount)}</span>
            </div>
            <div className="wl-team__what">
              {o.items.map((item) => <strong key={item.id}>{lineLabel(item)}</strong>)}
              {o.pickedUpAt && <span>Collected {when(o.pickedUpAt)}</span>}
            </div>
            <button
              type="button"
              className={`wl-team__btn ${o.pickedUpAt ? 'wl-team__btn--quiet' : ''}`}
              onClick={() => setPickedUp(o, !o.pickedUpAt)}
              disabled={busy === o.id}
            >
              {o.pickedUpAt ? 'Undo' : 'Collected'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
