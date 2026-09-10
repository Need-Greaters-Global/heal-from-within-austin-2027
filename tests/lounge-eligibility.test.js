import { test } from 'node:test'
import assert from 'node:assert/strict'
import { registrationQuery, eligibilityError } from '../src/lib/lounge-eligibility.js'

test('the lookup matches the email case-insensitively and only settled registrations', () => {
  const query = registrationQuery('Ada@Example.com')
  assert.deepEqual(query.where.email, { equals: 'ada@example.com', mode: 'insensitive' })
  assert.deepEqual(query.where.paymentStatus, { in: ['paid', 'comp'] })
  assert.deepEqual(query.select, { id: true })
})

test('a missing registration is an error, a found one is not', () => {
  assert.equal(eligibilityError({ id: 'reg_1' }), null)
  assert.match(eligibilityError(null), /registered/i)
  assert.match(eligibilityError(undefined), /registered/i)
})
