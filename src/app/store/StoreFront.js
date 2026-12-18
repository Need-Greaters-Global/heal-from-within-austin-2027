'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import {
  MERCH_PRODUCTS, ONE_SIZE, MAX_PER_LINE, getProduct, productAmount, formatMerchPrice, formatSize,
} from '@/lib/merch'

// The storefront: a product grid on the left, the bag and checkout on the
// right. Stock is fetched live so a size that sold out while the page was
// open shows as such instead of failing at payment — and when it fails at
// payment anyway (two buyers, one hat), the grid refreshes and the bag is
// trimmed to what is actually left.

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)

const STRIPE_APPEARANCE = {
  theme: 'flat',
  variables: {
    fontFamily: 'Inter, sans-serif',
    colorPrimary: '#0b2a4a',
    colorBackground: '#FFFFFF',
    colorText: '#1A2B3C',
    colorTextSecondary: '#7A8B9C',
    borderRadius: '0px',
    spacingUnit: '4px',
  },
  rules: {
    '.Input': { borderColor: '#E2E8F0', boxShadow: 'none', padding: '12px' },
    '.Input:focus': { borderColor: '#0b2a4a', boxShadow: 'none' },
    '.Label': {
      fontFamily: '"JetBrains Mono", monospace',
      fontSize: '0.65rem',
      fontWeight: '500',
      letterSpacing: '0.1em',
      textTransform: 'uppercase',
      color: '#7A8B9C',
    },
  },
}

const LOW_STOCK = 3
const lineKey = (productId, size) => `${productId}:${size}`

// Bag lines with quantities above what the shelf still holds are cut down to
// it, and lines with nothing left are dropped.
function clampBag(bag, remaining) {
  return bag
    .map((line) => ({ ...line, quantity: Math.min(line.quantity, remaining?.[line.productId]?.[line.size] ?? line.quantity) }))
    .filter((line) => line.quantity > 0)
}

export default function StoreFront() {
  const [availability, setAvailability] = useState(null)
  const [availabilityError, setAvailabilityError] = useState('')
  const [bag, setBag] = useState([])
  const [done, setDone] = useState(null)

  const loadAvailability = useCallback(async () => {
    try {
      const res = await fetch('/api/merch/availability', { cache: 'no-store' })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setAvailability(data)
      setBag((current) => clampBag(current, data.remaining))
      setAvailabilityError('')
    } catch {
      setAvailabilityError('Could not load stock. Please refresh the page.')
    }
  }, [])

  useEffect(() => { loadAvailability() }, [loadAvailability])

  const remaining = availability?.remaining
  const left = (productId, size) => remaining?.[productId]?.[size] ?? null
  const inBag = (productId, size) => bag.find((l) => l.productId === productId && l.size === size)?.quantity || 0

  function add(productId, size) {
    setBag((current) => {
      const existing = current.find((l) => l.productId === productId && l.size === size)
      if (existing) {
        return current.map((l) => (l === existing ? { ...l, quantity: l.quantity + 1 } : l))
      }
      return [...current, { productId, size, quantity: 1 }]
    })
  }

  function setQuantity(productId, size, quantity) {
    setBag((current) => current
      .map((l) => (l.productId === productId && l.size === size ? { ...l, quantity } : l))
      .filter((l) => l.quantity > 0))
  }

  const total = useMemo(
    () => bag.reduce((sum, l) => sum + productAmount(getProduct(l.productId)) * l.quantity, 0),
    [bag],
  )

  if (done) {
    return <OrderDone order={done} onAgain={() => { setDone(null); setBag([]); loadAvailability() }} />
  }

  return (
    <section className="sh-main">
      <div className="sh-main__inner">
        <div className="sh-products">
          {availabilityError && <p className="sh-error">{availabilityError}</p>}
          {MERCH_PRODUCTS.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              left={(size) => left(p.id, size)}
              inBag={(size) => inBag(p.id, size)}
              onAdd={(size) => add(p.id, size)}
            />
          ))}
        </div>

        <aside className="sh-bag">
          <h2 className="sh-bag__title">Your bag</h2>
          {!bag.length && <p className="sh-bag__empty">Nothing in your bag yet.</p>}
          {bag.map((line) => {
            const product = getProduct(line.productId)
            const max = Math.min(MAX_PER_LINE, left(line.productId, line.size) ?? MAX_PER_LINE)
            return (
              <div key={lineKey(line.productId, line.size)} className="sh-line">
                <span className="sh-line__swatch" style={{ background: product.swatch }} aria-hidden="true" />
                <div className="sh-line__main">
                  <span className="sh-line__name">{product.label}</span>
                  <span className="sh-line__meta">
                    {product.colour}{formatSize(line.size) && ` · ${formatSize(line.size)}`} · {formatMerchPrice(productAmount(product))}
                  </span>
                </div>
                <div className="sh-qty" aria-label={`Quantity of ${product.label}`}>
                  <button type="button" onClick={() => setQuantity(line.productId, line.size, line.quantity - 1)} aria-label="Remove one">−</button>
                  <span>{line.quantity}</span>
                  <button type="button" onClick={() => setQuantity(line.productId, line.size, line.quantity + 1)} disabled={line.quantity >= max} aria-label="Add one">+</button>
                </div>
              </div>
            )
          })}

          {bag.length > 0 && (
            <>
              <div className="sh-bag__total">
                <span>Total</span>
                <strong>{formatMerchPrice(total)}</strong>
              </div>
              <Elements
                stripe={stripePromise}
                options={{ mode: 'payment', amount: total, currency: 'usd', paymentMethodTypes: ['card'], appearance: STRIPE_APPEARANCE }}
              >
                <CheckoutForm bag={bag} total={total} onDone={setDone} onShort={loadAvailability} />
              </Elements>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}

function ProductCard({ product, left, inBag, onAdd }) {
  const sizes = product.sizes || [ONE_SIZE]
  const [size, setSize] = useState(product.sizes ? '' : ONE_SIZE)

  const available = (s) => {
    const stock = left(s)
    return stock == null ? null : Math.max(0, stock - inBag(s))
  }
  const soldOut = sizes.every((s) => available(s) === 0)
  const chosenLeft = size ? available(size) : null
  const canAdd = Boolean(size) && chosenLeft != null && chosenLeft > 0 && inBag(size) < MAX_PER_LINE

  // Garments with a back print carry a second image; the card starts on the
  // front and the small toggle flips it, so the back graphic is never hidden
  // behind a hover a phone cannot make.
  const [side, setSide] = useState('front')
  const art = side === 'back' && product.imageBack ? product.imageBack : product.image

  return (
    <article className={`sh-product ${soldOut ? 'sh-product--out' : ''}`}>
      <div className="sh-product__art" style={{ background: art ? undefined : product.swatch }}>
        {art
          ? <img src={art} alt={`${product.label} in ${product.colour}, ${side}`} />
          : <span className="sh-product__art-label">{product.colour}</span>}
        {product.imageBack && (
          <div className="sh-product__sides" role="group" aria-label="View">
            {['front', 'back'].map((s) => (
              <button
                key={s}
                type="button"
                className={`sh-product__side ${side === s ? 'sh-product__side--on' : ''}`}
                aria-pressed={side === s}
                onClick={() => setSide(s)}
              >
                {s === 'front' ? 'Front' : 'Back'}
              </button>
            ))}
          </div>
        )}
        {soldOut && <span className="sh-product__badge">Sold out</span>}
      </div>
      <span className="sh-product__category">{product.category}</span>
      <h3 className="sh-product__name">{product.label}</h3>
      <p className="sh-product__meta">{product.colour} · {formatMerchPrice(productAmount(product))}</p>

      {product.sizes && (
        <div className="sh-sizes" role="radiogroup" aria-label={`${product.label} size`}>
          {product.sizes.map((s) => {
            const n = available(s)
            return (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={size === s}
                disabled={n === 0}
                className={`sh-size ${size === s ? 'sh-size--active' : ''}`}
                onClick={() => setSize(s)}
                title={n === 0 ? 'Sold out' : n != null && n <= LOW_STOCK ? `${n} left` : undefined}
              >
                {s}
              </button>
            )
          })}
        </div>
      )}

      <div className="sh-product__foot">
        <button type="button" className="sh-add" disabled={!canAdd} onClick={() => onAdd(size)}>
          {soldOut ? 'Sold out' : product.sizes && !size ? 'Choose a size' : inBag(size) ? 'Add another' : 'Add to bag'}
        </button>
        {chosenLeft != null && chosenLeft > 0 && chosenLeft <= LOW_STOCK && (
          <span className="sh-product__low">{chosenLeft} left</span>
        )}
      </div>
    </article>
  )
}

function CheckoutForm({ bag, total, onDone, onShort }) {
  const stripe = useStripe()
  const elements = useElements()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!stripe || !elements) return
    setError('')

    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) {
      setError('Please fill in your name and email.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    setSubmitting(true)
    try {
      await pay()
    } catch (err) {
      console.error('shop checkout failed:', err)
      setError('We couldn\'t reach the server. Please check your connection and try again.')
      setSubmitting(false)
    }
  }

  async function pay() {
    // Card details are validated before anything is written, so a fumbled
    // card holds no stock.
    const { error: submitError } = await elements.submit()
    if (submitError) {
      setError(submitError.message)
      setSubmitting(false)
      return
    }

    const res = await fetch('/api/merch/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, items: bag }),
    })
    const data = await res.json().catch(() => ({}))

    if (!res.ok || !data.clientSecret) {
      setError(data.error || 'Something went wrong. Please try again.')
      if (data.code === 'short') onShort()
      setSubmitting(false)
      return
    }

    const { error: payError, paymentIntent } = await stripe.confirmPayment({
      elements,
      clientSecret: data.clientSecret,
      redirect: 'if_required',
    })

    if (payError) {
      setError(payError.message)
      setSubmitting(false)
      return
    }

    if (paymentIntent.status === 'succeeded') {
      // Nudges the receipt out early; the webhook covers it if this fails.
      await fetch('/api/merch/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentIntentId: paymentIntent.id }),
      }).catch((err) => console.error('shop confirm ping failed (webhook will cover it):', err))

      onDone({ pickupCode: data.pickupCode, amount: data.amount, email: form.email.trim(), bag })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setError(
      'Your payment is still being processed. Please do not pay again — ' +
      'watch for a confirmation email, or contact conference@pepmed.org.',
    )
    setSubmitting(false)
  }

  return (
    <form className="sh-checkout" onSubmit={handleSubmit} noValidate>
      <div className="sh-form__row">
        <div className="sh-form__field">
          <label className="sh-form__label" htmlFor="sh-firstName">First name *</label>
          <input id="sh-firstName" className="sh-form__input" name="firstName" value={form.firstName} onChange={onChange} autoComplete="given-name" required />
        </div>
        <div className="sh-form__field">
          <label className="sh-form__label" htmlFor="sh-lastName">Last name *</label>
          <input id="sh-lastName" className="sh-form__input" name="lastName" value={form.lastName} onChange={onChange} autoComplete="family-name" required />
        </div>
      </div>
      <div className="sh-form__field">
        <label className="sh-form__label" htmlFor="sh-email">Email *</label>
        <input id="sh-email" className="sh-form__input" type="email" name="email" value={form.email} onChange={onChange} autoComplete="email" required />
      </div>
      <div className="sh-form__field">
        <label className="sh-form__label" htmlFor="sh-phone">Mobile phone</label>
        <input id="sh-phone" className="sh-form__input" type="tel" name="phone" value={form.phone} onChange={onChange} autoComplete="tel" />
      </div>

      <div className="sh-form__payment">
        <PaymentElement options={{ layout: 'tabs' }} />
      </div>

      {error && <p className="sh-error" role="alert">{error}</p>}

      <button type="submit" className="sh-pay" disabled={submitting || !stripe}>
        {submitting ? 'Processing…' : `Pay ${formatMerchPrice(total)}`}
      </button>
      <p className="sh-fine">
        Collect at the pop-up shop, Four Seasons Hotel Washington, DC, September 17–18. Orders are
        non-refundable; uncollected items are forfeited after the congress.
      </p>
    </form>
  )
}

function OrderDone({ order, onAgain }) {
  return (
    <section className="sh-done">
      <svg className="sh-done__icon" width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="31" stroke="#0b2a4a" strokeWidth="2" />
        <path d="M20 33l8 8 16-18" stroke="#0b2a4a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h2 className="sh-done__title">YOU&apos;RE ALL SET.</h2>
      <p className="sh-done__text">Show this code at the pop-up shop to collect your order.</p>
      <div className="sh-done__code">
        <span>Pickup code</span>
        <strong>{order.pickupCode}</strong>
      </div>
      <ul className="sh-done__items">
        {order.bag.map((line) => {
          const product = getProduct(line.productId)
          return (
            <li key={lineKey(line.productId, line.size)}>
              {product.label} ({product.colour}){formatSize(line.size) && `, ${formatSize(line.size)}`} × {line.quantity}
            </li>
          )
        })}
      </ul>
      <p className="sh-done__text">
        {formatMerchPrice(order.amount)} paid. A receipt with this code is on its way to {order.email}.
      </p>
      <button type="button" className="sh-done__link" onClick={onAgain}>Order more</button>
    </section>
  )
}
