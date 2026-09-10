import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  MERCH_PRODUCTS, RETAIL_MARKUP, MAX_PER_LINE, ONE_SIZE,
  getProduct, productAmount, normalizeSize, normalizeCart, cartTotal,
  remainingStock, firstShortLine, pickupCodeFrom, formatMerchPrice,
} from '../src/lib/merch.js'

test('retail is the markup on Kendall\'s unit cost, for every product', () => {
  for (const p of MERCH_PRODUCTS) {
    assert.equal(productAmount(p), p.unitCost * RETAIL_MARKUP)
  }
  assert.equal(productAmount(getProduct('olive-club-hat')), 3490)
  assert.equal(productAmount(getProduct('peptides-doc-crewneck')), 6050)
})

test('the catalog carries Kendall\'s inventory: 20 per hat, 10 per size otherwise', () => {
  assert.equal(getProduct('olive-club-hat').stock[ONE_SIZE], 20)
  assert.deepEqual(getProduct('future-tee').stock, { S: 10, M: 10, L: 10, XL: 10 })
  const total = MERCH_PRODUCTS.reduce(
    (sum, p) => sum + Object.values(p.stock).reduce((a, b) => a + b, 0), 0)
  assert.equal(total, 20 + 20 + 40 * 5)
})

test('normalizeSize: hats ignore the size, apparel needs a real one', () => {
  assert.equal(normalizeSize(getProduct('olive-club-hat'), 'XL'), ONE_SIZE)
  assert.equal(normalizeSize(getProduct('future-tee'), 'm'), 'M')
  assert.equal(normalizeSize(getProduct('future-tee'), 'XXL'), null)
  assert.equal(normalizeSize(getProduct('future-tee'), ''), null)
  assert.equal(normalizeSize(null, 'M'), null)
})

test('normalizeCart merges duplicate lines and prices them from the catalog', () => {
  const { lines, error } = normalizeCart([
    { productId: 'future-tee', size: 'M', quantity: 1, unitAmount: 1 },
    { productId: 'future-tee', size: 'm', quantity: 2 },
    { productId: 'olive-club-hat', size: 'whatever', quantity: 1 },
  ])
  assert.equal(error, null)
  assert.deepEqual(lines, [
    { productId: 'future-tee', size: 'M', quantity: 3, unitAmount: 4100 },
    { productId: 'olive-club-hat', size: ONE_SIZE, quantity: 1, unitAmount: 3490 },
  ])
  assert.equal(cartTotal(lines), 3 * 4100 + 3490)
})

test('normalizeCart refuses empty bags, unknown items, missing sizes and silly quantities', () => {
  assert.match(normalizeCart([]).error, /empty/)
  assert.match(normalizeCart(null).error, /empty/)
  assert.match(normalizeCart([{ productId: 'nope', quantity: 1 }]).error, /no longer available/)
  assert.match(normalizeCart([{ productId: 'future-tee', quantity: 1 }]).error, /choose a size/)
  assert.match(normalizeCart([{ productId: 'future-tee', size: 'M', quantity: 0 }]).error, /quantity/)
  assert.match(normalizeCart([{ productId: 'future-tee', size: 'M', quantity: 1.5 }]).error, /quantity/)
  assert.match(normalizeCart([{ productId: 'future-tee', size: 'M', quantity: MAX_PER_LINE + 1 }]).error, /up to/)
})

test('remainingStock subtracts reservations and never goes negative', () => {
  const remaining = remainingStock({ 'future-tee:M': 4, 'olive-club-hat:one-size': 25 })
  assert.equal(remaining['future-tee'].M, 6)
  assert.equal(remaining['future-tee'].L, 10)
  assert.equal(remaining['olive-club-hat'][ONE_SIZE], 0)
})

test('firstShortLine names the line the stock cannot cover', () => {
  const remaining = remainingStock({ 'future-tee:M': 9 })
  const lines = [
    { productId: 'olive-club-hat', size: ONE_SIZE, quantity: 1 },
    { productId: 'future-tee', size: 'M', quantity: 2 },
  ]
  assert.equal(firstShortLine(lines, remaining).productId, 'future-tee')
  assert.equal(firstShortLine(lines.slice(0, 1), remaining), null)
})

test('pickup codes are six characters from the unambiguous alphabet', () => {
  const code = pickupCodeFrom(Buffer.from([0, 1, 2, 255, 128, 64, 9, 9]))
  assert.equal(code.length, 6)
  assert.doesNotMatch(code, /[01OI]/)
})

test('formatMerchPrice renders cents as dollars', () => {
  assert.equal(formatMerchPrice(3490), '$34.90')
  assert.equal(formatMerchPrice(6050), '$60.50')
})
