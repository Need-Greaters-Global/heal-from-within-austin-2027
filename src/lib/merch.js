// The pop-up shop catalog — single source of truth for what is sold, at what
// price, and how many exist. Imported by the storefront (display), the checkout
// route (authoritative price and stock) and the admin list, so all three agree.
// NEVER trust a client-supplied price: resolve it from here on the server.
//
// Source: Kendall Lach (DH Events), "AAPM App Apparel Storefront", Sep 7 2026
// (items and inventory) and Sep 9 2026 (unit costs, "we recommend setting each
// item at twice its unit cost"). Retail is that recommendation until Sara
// confirms otherwise — change RETAIL_MARKUP, not the individual prices.
// Product images are cut from the supplier proofs Kendall sent on Sep 11 2026
// (order sheets 45598 to 45604): `image` is the front, `imageBack` the back
// where the garment has a back print. A product with no `image` falls back to
// its colour swatch on the card. The `-v2` suffix is a cache buster: the
// files were re-cut once after going live and stale copies kept being served
// under the old names, so any re-cut must bump the suffix.

export const RETAIL_MARKUP = 2

export const APPAREL_SIZES = ['S', 'M', 'L', 'XL']

// How long a pending order keeps its stock while the buyer is at the card
// form. After this, an unpaid order no longer counts against inventory; if
// the card goes through anyway the webhook still marks it paid, so at worst
// the shop is oversold by a straggler — a problem for 40 sweatshirts only in
// theory.
export const HOLD_MINUTES = 20

// The most of one line item a single order may carry. Keeps a typo from
// reserving the whole run.
export const MAX_PER_LINE = 5

const perSize = (count) => Object.fromEntries(APPAREL_SIZES.map((s) => [s, count]))

export const MERCH_PRODUCTS = [
  {
    id: 'olive-club-hat',
    label: 'Peptides Club Hat',
    colour: 'Olive',
    category: 'Hats',
    unitCost: 1745,
    sizes: null,
    stock: { 'one-size': 20 },
    swatch: '#6B7A4B',
    image: '/images/store/olive-club-hat-front-v2.webp',
  },
  {
    id: 'ivory-trucker-hat',
    label: 'PEPMED Trucker Hat',
    colour: 'Ivory',
    category: 'Hats',
    unitCost: 1635,
    sizes: null,
    stock: { 'one-size': 20 },
    swatch: '#EFE9DC',
    image: '/images/store/ivory-trucker-hat-front-v2.webp',
  },
  {
    id: 'future-tee',
    label: 'Future of PEPMED T-Shirt',
    colour: 'Ivory',
    category: 'Graphic T-Shirts',
    unitCost: 2050,
    sizes: APPAREL_SIZES,
    stock: perSize(10),
    swatch: '#EDE5D0',
    image: '/images/store/future-tee-front-v2.webp',
    imageBack: '/images/store/future-tee-back-v2.webp',
  },
  {
    id: 'peptide-graphic-tee',
    label: 'Peptide Graphic T-Shirt',
    colour: 'White',
    category: 'Graphic T-Shirts',
    unitCost: 1605,
    sizes: APPAREL_SIZES,
    stock: perSize(10),
    swatch: '#FFFFFF',
    image: '/images/store/peptide-graphic-tee-front-v2.webp',
    imageBack: '/images/store/peptide-graphic-tee-back-v2.webp',
  },
  {
    id: 'physicians-tee',
    label: 'Physicians Graphic T-Shirt',
    colour: 'Navy',
    category: 'Graphic T-Shirts',
    unitCost: 1700,
    sizes: APPAREL_SIZES,
    stock: perSize(10),
    swatch: '#1E2A44',
    image: '/images/store/physicians-tee-front-v2.webp',
    imageBack: '/images/store/physicians-tee-back-v2.webp',
  },
  {
    id: 'peptides-doc-crewneck',
    label: 'Peptides Doc Crewneck',
    colour: 'Navy',
    category: 'Crewneck Sweatshirts',
    unitCost: 3025,
    sizes: APPAREL_SIZES,
    stock: perSize(10),
    swatch: '#1E2A44',
    image: '/images/store/peptides-doc-crewneck-front-v2.webp',
    imageBack: '/images/store/peptides-doc-crewneck-back-v2.webp',
  },
  {
    id: 'club-crewneck',
    label: 'Peptides Club Crewneck',
    colour: 'Heather Grey',
    category: 'Crewneck Sweatshirts',
    unitCost: 2430,
    sizes: APPAREL_SIZES,
    stock: perSize(10),
    swatch: '#A9ADB2',
    image: '/images/store/club-crewneck-front-v2.webp',
  },
]

// The size key used for a one-size item, so stock and order lines index the
// same way whether or not a product has sizes.
export const ONE_SIZE = 'one-size'

export const getProduct = (id) => MERCH_PRODUCTS.find((p) => p.id === id) || null

// Retail price in cents. Exactly the markup on the unit cost — no rounding,
// so the number on the page is the one Kendall quoted times two.
export const productAmount = (product) => product.unitCost * RETAIL_MARKUP

// The size a line item is stored under. A sized product must name one of its
// sizes; a one-size product ignores whatever was sent. Returns null when the
// size is not one the product comes in.
export function normalizeSize(product, size) {
  if (!product) return null
  if (!product.sizes) return ONE_SIZE
  const wanted = String(size ?? '').trim().toUpperCase()
  return product.sizes.includes(wanted) ? wanted : null
}

// Human label for a stored size — hats have none.
export const formatSize = (size) => (size && size !== ONE_SIZE ? size : '')

// "$34.90"
export function formatMerchPrice(cents) {
  return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

// Reduces a submitted cart to validated lines: known product, valid size,
// integer quantity within bounds, duplicates merged. Returns { lines, error }.
export function normalizeCart(input) {
  if (!Array.isArray(input) || !input.length) {
    return { lines: [], error: 'Your bag is empty.' }
  }

  const merged = new Map()
  for (const raw of input) {
    const product = getProduct(raw?.productId)
    if (!product) return { lines: [], error: 'One of the items in your bag is no longer available.' }

    const size = normalizeSize(product, raw?.size)
    if (!size) return { lines: [], error: `Please choose a size for the ${product.label}.` }

    const quantity = Number(raw?.quantity)
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { lines: [], error: `Please choose a quantity for the ${product.label}.` }
    }

    const key = `${product.id}:${size}`
    const existing = merged.get(key)
    const total = (existing?.quantity || 0) + quantity
    if (total > MAX_PER_LINE) {
      return { lines: [], error: `You can order up to ${MAX_PER_LINE} of each item.` }
    }
    merged.set(key, { productId: product.id, size, quantity: total, unitAmount: productAmount(product) })
  }

  return { lines: [...merged.values()], error: null }
}

export const cartTotal = (lines) => lines.reduce((sum, l) => sum + l.unitAmount * l.quantity, 0)

// Stock left per product and size given what is already spoken for:
// `reserved` is { 'productId:size': quantity }. Zero-filled, never negative.
export function remainingStock(reserved = {}) {
  const remaining = {}
  for (const p of MERCH_PRODUCTS) {
    remaining[p.id] = {}
    for (const [size, count] of Object.entries(p.stock)) {
      remaining[p.id][size] = Math.max(0, count - (reserved[`${p.id}:${size}`] || 0))
    }
  }
  return remaining
}

// The first line the stock cannot cover, or null when every line fits.
export function firstShortLine(lines, remaining) {
  return lines.find((l) => (remaining[l.productId]?.[l.size] ?? 0) < l.quantity) || null
}

// Pickup codes: 6 characters, no 0/O/1/I so nothing is misread at the counter.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const PICKUP_CODE_LENGTH = 6

export function pickupCodeFrom(randomBytes) {
  let code = ''
  for (let i = 0; i < PICKUP_CODE_LENGTH; i += 1) {
    code += CODE_ALPHABET[randomBytes[i] % CODE_ALPHABET.length]
  }
  return code
}
