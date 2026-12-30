import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SESSION_SECONDS, createSession, isFromThisSite, isSessionValid, sessionFrom } from '../src/lib/admin-session.js'
import { isAdminAuthorized } from '../src/lib/admin-auth.js'
import { csvCell } from '../src/lib/csv.js'

const NOW = 1_800_000_000_000

test('a pass works until it ends', () => {
  const pass = createSession('correct horse', NOW)
  assert.equal(isSessionValid(pass, ['correct horse'], NOW), true)
  assert.equal(isSessionValid(pass, ['correct horse'], NOW + SESSION_SECONDS * 1000), false)
})

test('changing the password ends every pass, and no password means no pass', () => {
  const pass = createSession('correct horse', NOW)
  assert.equal(isSessionValid(pass, ['another'], NOW), false)
  assert.equal(isSessionValid(pass, [], NOW), false)
})

test('a pass cannot be stretched or made up', () => {
  const [expires, signature] = createSession('correct horse', NOW).split('.')
  assert.equal(isSessionValid(`${Number(expires) + 9999}.${signature}`, ['correct horse'], NOW), false)
  for (const junk of ['', undefined, '.', `${expires}.`, `${expires}.${'A'.repeat(43)}`, 'x.y', `${expires}.${signature}x`]) {
    assert.equal(isSessionValid(junk, ['correct horse'], NOW), false)
  }
})

test('a pass counts only on this site\'s own requests', () => {
  const from = (headers) => isFromThisSite(new Headers(headers))
  assert.equal(from({ 'sec-fetch-site': 'same-origin' }), true)
  assert.equal(from({ 'sec-fetch-site': 'cross-site' }), false)
  assert.equal(from({ 'sec-fetch-site': 'same-site' }), false)
  assert.equal(from({ origin: 'https://evil.example', host: 'site.org' }), false)
  assert.equal(from({ origin: 'https://site.org', host: 'site.org' }), true)
})

test('the password or a pass opens the panel, an empty Bearer does not', () => {
  process.env.ADMIN_PASSWORD = 'correct horse'
  delete process.env.ADMIN_SECRET
  const ask = (headers) => isAdminAuthorized({ headers: new Headers(headers) })
  assert.equal(ask({ authorization: 'Bearer correct horse' }), true)
  assert.equal(ask({ cookie: `a=b; hfw-admin=${createSession('correct horse')}`, authorization: 'Bearer' }), true)
  for (const bad of [{}, { authorization: 'Bearer' }, { authorization: 'Bearer nope' }, { cookie: 'hfw-admin=1.x' }]) {
    assert.equal(ask(bad), false)
  }
  assert.equal(sessionFrom(new Headers({ cookie: 'xhfw-admin=1' })), '')
})

test('a typed formula is exported as plain text', () => {
  assert.equal(csvCell('=HYPERLINK("http://evil","x")'), '"\'=HYPERLINK(""http://evil"",""x"")"')
  for (const bad of ['+1+cmd|x', '@SUM(A1)', '-2+3+cmd', '\t=1+1']) assert.match(csvCell(bad), /^"'/)
  for (const good of ['+1 (512) 555-0100', '-12', 'Jane', 'a=b', '', null]) assert.doesNotMatch(csvCell(good), /^"'/)
})
