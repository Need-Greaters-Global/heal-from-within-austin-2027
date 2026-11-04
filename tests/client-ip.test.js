import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clientIp } from '../src/lib/client-ip.js'

const headers = (pairs) => new Headers(pairs)

test('an edge-written header wins over the forwarded chain', () => {
  // x-forwarded-for arrives with whatever the caller put in it. The two
  // headers below are written by Vercel's edge and cannot be set from outside.
  const h = headers({
    'x-forwarded-for': '1.2.3.4',
    'x-vercel-forwarded-for': '203.0.113.9',
  })
  assert.equal(clientIp(h), '203.0.113.9')
})

test('x-real-ip is used when the Vercel header is absent', () => {
  assert.equal(clientIp(headers({ 'x-forwarded-for': '1.2.3.4', 'x-real-ip': '203.0.113.9' })), '203.0.113.9')
})

test('the forwarded chain is read from the last hop, not the first', () => {
  // A caller can prepend anything to x-forwarded-for; the proxy appends the
  // address it actually saw. Taking the first entry let one address present
  // itself as a new one on every request and reset its rate-limit bucket.
  assert.equal(clientIp(headers({ 'x-forwarded-for': '9.9.9.9, 8.8.8.8, 203.0.113.9' })), '203.0.113.9')
})

test('a single-hop forwarded chain still works', () => {
  assert.equal(clientIp(headers({ 'x-forwarded-for': '203.0.113.9' })), '203.0.113.9')
})

test('empty entries in the chain are skipped', () => {
  assert.equal(clientIp(headers({ 'x-forwarded-for': '203.0.113.9, ,' })), '203.0.113.9')
})

test('a request with no address headers falls back to one shared bucket', () => {
  assert.equal(clientIp(headers({})), 'unknown')
  assert.equal(clientIp(headers({ 'x-forwarded-for': '   ' })), 'unknown')
})
