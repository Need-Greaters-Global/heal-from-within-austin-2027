import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pickupRows, pickupSummary, matchesPickupFilter } from '../src/lib/shop-pickup.js'

const orders = [
  { id: 'a', pickupCode: 'K7Q2M9', paymentStatus: 'paid', pickedUpAt: null, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.org' },
  { id: 'b', pickupCode: 'X3P8RT', paymentStatus: 'paid', pickedUpAt: '2026-09-17T14:00:00Z', firstName: 'Grace', lastName: 'Hopper', email: 'grace@example.org' },
  { id: 'c', pickupCode: 'ZZ1111', paymentStatus: 'pending', pickedUpAt: null, firstName: 'Nobody', lastName: 'Paid', email: 'cart@example.org' },
]

test('an unpaid order never reaches the booth, whatever the filter', () => {
  for (const filter of ['to-collect', 'collected', 'all']) {
    assert.equal(matchesPickupFilter(orders[2], filter), false)
    assert.ok(!pickupRows(orders, filter, '').some((o) => o.id === 'c'))
  }
})

test('the default view is what is still to be handed over', () => {
  assert.deepEqual(pickupRows(orders, 'to-collect', '').map((o) => o.id), ['a'])
  assert.deepEqual(pickupRows(orders, 'collected', '').map((o) => o.id), ['b'])
  assert.deepEqual(pickupRows(orders, 'all', '').map((o) => o.id), ['a', 'b'])
})

test('a code read off a receipt matches however it is typed', () => {
  assert.deepEqual(pickupRows(orders, 'all', 'k7q2m9').map((o) => o.id), ['a'])
  assert.deepEqual(pickupRows(orders, 'all', 'K7Q 2M9').map((o) => o.id), ['a'])
  assert.deepEqual(pickupRows(orders, 'all', 'x3p-8rt').map((o) => o.id), ['b'])
  assert.deepEqual(pickupRows(orders, 'all', 'hopper').map((o) => o.id), ['b'])
  assert.deepEqual(pickupRows(orders, 'all', 'ada@').map((o) => o.id), ['a'])
  assert.deepEqual(pickupRows(orders, 'all', 'nothing'), [])
})

test('the summary counts paid orders only', () => {
  assert.deepEqual(pickupSummary(orders), { paid: 2, collected: 1, toCollect: 1 })
  assert.deepEqual(pickupSummary([]), { paid: 0, collected: 0, toCollect: 0 })
})
