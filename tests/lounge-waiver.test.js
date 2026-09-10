import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateWaiver, waiverRecord, isWaiverSigned, WAIVER_VERSION } from '../src/lib/lounge-waiver.js'

const name = { firstName: 'Ada', lastName: 'Lovelace' }

test('a ticked box and a matching typed name is a signature', () => {
  assert.deepEqual(validateWaiver({ ...name, accepted: true, signature: 'Ada Lovelace' }), { ok: true, error: null })
  assert.equal(validateWaiver({ ...name, accepted: true, signature: '  ada   LOVELACE ' }).ok, true)
})

test('an unticked box, an empty signature, or someone else\'s name is not', () => {
  assert.match(validateWaiver({ ...name, accepted: false, signature: 'Ada Lovelace' }).error, /accept/)
  assert.match(validateWaiver({ ...name, accepted: 'true', signature: 'Ada Lovelace' }).error, /accept/)
  assert.match(validateWaiver({ ...name, accepted: true, signature: '' }).error, /type your full name/)
  assert.match(validateWaiver({ ...name, accepted: true, signature: 'A. Lovelace' }).error, /must match/)
})

test('waiverRecord pins the version and tidies the signature', () => {
  const now = new Date('2026-09-17T12:00:00Z')
  assert.deepEqual(waiverRecord('  Ada   Lovelace ', now), {
    waiverAcceptedAt: now,
    waiverVersion: WAIVER_VERSION,
    waiverSignature: 'Ada Lovelace',
  })
})

test('isWaiverSigned reads the stamp, so pre-waiver bookings show unsigned', () => {
  assert.equal(isWaiverSigned({ waiverAcceptedAt: new Date() }), true)
  assert.equal(isWaiverSigned({ waiverAcceptedAt: null }), false)
  assert.equal(isWaiverSigned(undefined), false)
})
