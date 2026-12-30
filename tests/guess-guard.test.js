import { test } from 'node:test'
import assert from 'node:assert/strict'
import { guessGuard, refusal } from '../src/lib/guess-guard.js'

const right = () => true
const wrong = () => false

test('after the limit even the right password is refused', () => {
  const judge = guessGuard({ limit: 3 })
  for (let i = 0; i < 3; i += 1) assert.equal(judge('1.1.1.1', 'x', wrong), 'wrong')
  assert.equal(judge('1.1.1.1', 'x', right), 'locked')
  assert.equal(judge('2.2.2.2', 'x', right), 'ok', 'another address is not affected')
})

test('the right password is never counted, nor a request without one', () => {
  const judge = guessGuard({ limit: 2 })
  for (let i = 0; i < 50; i += 1) assert.equal(judge('1.1.1.1', 'x', right), 'ok')
  for (let i = 0; i < 50; i += 1) assert.equal(judge('1.1.1.1', '', wrong), 'wrong')
  assert.equal(judge('1.1.1.1', 'x', right), 'ok')
})

test('the lock ends, and knocking while locked does not extend it', () => {
  let time = 0
  const judge = guessGuard({ limit: 2, interval: 1000, now: () => time })
  judge('1.1.1.1', 'x', wrong)
  judge('1.1.1.1', 'x', wrong)
  time = 900
  assert.equal(judge('1.1.1.1', 'x', wrong), 'locked')
  time = 1000
  assert.equal(judge('1.1.1.1', 'x', right), 'ok')
})

test('the answers', async () => {
  assert.equal(refusal('ok'), null)
  assert.equal(refusal('wrong').status, 401)
  assert.equal(refusal('locked').status, 429)
  assert.match((await refusal('locked').json()).error, /Wait 15 minutes/)
})
