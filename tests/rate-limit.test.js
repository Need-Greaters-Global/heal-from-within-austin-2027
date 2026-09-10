import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rateLimit } from '../src/lib/rate-limit.js'

test('a limiter allows `limit` calls per interval, then refuses', () => {
  const check = rateLimit({ interval: 60000, limit: 3 })
  assert.equal(check('1.1.1.1').success, true)
  assert.equal(check('1.1.1.1').success, true)
  assert.equal(check('1.1.1.1').remaining, 0)
  assert.equal(check('1.1.1.1').success, false)
})

test('addresses do not share a bucket', () => {
  const check = rateLimit({ interval: 60000, limit: 1 })
  assert.equal(check('1.1.1.1').success, true)
  assert.equal(check('2.2.2.2').success, true)
  assert.equal(check('1.1.1.1').success, false)
})

test('two limiters do not share buckets for the same address', () => {
  const teamLogin = rateLimit({ interval: 60000, limit: 10 })
  const adminLogin = rateLimit({ interval: 60000, limit: 5 })
  for (let i = 0; i < 12; i += 1) teamLogin('unknown')
  const first = adminLogin('unknown')
  assert.equal(first.success, true, 'admin login unaffected by team-portal attempts')
  assert.equal(first.remaining, 4)
})

test('a missing address falls back to one shared "unknown" bucket per limiter', () => {
  const check = rateLimit({ interval: 60000, limit: 1 })
  assert.equal(check('').success, true)
  assert.equal(check(undefined).success, false)
})
