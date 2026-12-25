import { test } from 'node:test'
import assert from 'node:assert/strict'
import { missingForOpening } from '../src/lib/registration-readiness.js'
import { TICKETS, resolveAmount, ticketsOnSale } from '../src/lib/tickets.js'

const PRICED = [{ purchasable: true, amount: 10000 }]
const ENV = {
  STRIPE_SECRET_KEY: 'a',
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: 'b',
  STRIPE_WEBHOOK_SECRET: 'c',
  RESEND_API_KEY: 'd',
  EMAIL_FROM: 'e',
}

test('with prices and every key in place nothing blocks the switch', () => {
  assert.deepEqual(missingForOpening({ tickets: PRICED, env: ENV }), [])
})

test('each missing key blocks the switch on its own', () => {
  for (const key of Object.keys(ENV)) {
    assert.equal(missingForOpening({ tickets: PRICED, env: { ...ENV, [key]: '' } }).length, 1, key)
  }
})

test('no price, a zero price and a comped ticket all block the switch', () => {
  for (const ticket of [
    { purchasable: true, amount: null },
    { purchasable: true, amount: 0 },
    { purchasable: false, amount: 10000 },
  ]) {
    assert.equal(missingForOpening({ tickets: [ticket], env: ENV }).length, 1)
  }
})

test('a tier without a price is neither listed nor sold', () => {
  const unpriced = TICKETS.filter((t) => t.purchasable && !(t.amount > 0))
  const listed = new Set(ticketsOnSale().map((t) => t.id))
  for (const { id } of unpriced) {
    assert.equal(resolveAmount(id), null)
    assert.ok(!listed.has(id))
  }
})
