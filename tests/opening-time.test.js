import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LIMIT, LOOP, PART, openingPlan } from '../src/components/ComingSoon/opening-time.js'

test('a logo that arrives in good time plays its whole opening', () => {
  assert.deepEqual(openingPlan(600), { wait: LOOP, part: true })
})

test('the opening never keeps a visitor past the limit', () => {
  for (let now = 0; now <= 12000; now += 100) {
    const { wait } = openingPlan(now)
    assert.ok(wait >= 0)
    assert.ok(now + wait <= Math.max(now, LIMIT), `arrived ${now}, left ${now + wait}`)
  }
})

test('a late logo leaves while it still reads as the words, not mid change', () => {
  for (let now = LIMIT - LOOP + 1; now <= LIMIT; now += 100) assert.ok(openingPlan(now).wait <= 1400)
})

test('the two halves only fly in when there is time for them to meet', () => {
  assert.equal(openingPlan(LIMIT - PART + 1).part, false)
  assert.equal(openingPlan(LIMIT - 1400).part, true)
})
