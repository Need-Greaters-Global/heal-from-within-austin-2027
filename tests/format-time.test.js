import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatTime } from '../src/components/Offsite/format-time.js'

test('a length reads as minutes and seconds', () => {
  assert.equal(formatTime(13.35), '00:13')
  assert.equal(formatTime(139), '02:19')
})

test('a length that is not known yet reads as zero', () => {
  for (const value of [NaN, Infinity, undefined, null, -1]) assert.equal(formatTime(value), '00:00')
})
