const test = require('node:test')
const assert = require('node:assert')

const load = () => import('../src/lib/database-url.js')
const LIVE = 'postgresql://live'
const TRIAL = 'postgresql://trial'

test('the live site uses the live database', async () => {
  const { databaseUrl } = await load()
  assert.equal(databaseUrl({ VERCEL_ENV: 'production', DATABASE_URL: LIVE, PREVIEW_DATABASE_URL: TRIAL }), LIVE)
})

test('a preview uses the trial database, and refuses to start without one', async () => {
  const { databaseUrl } = await load()
  assert.equal(databaseUrl({ VERCEL_ENV: 'preview', DATABASE_URL: LIVE, PREVIEW_DATABASE_URL: TRIAL }), TRIAL)
  assert.throws(() => databaseUrl({ VERCEL_ENV: 'preview', DATABASE_URL: LIVE }), /PREVIEW_DATABASE_URL/)
})

test('a developer machine prefers the trial database', async () => {
  const { databaseUrl } = await load()
  assert.equal(databaseUrl({ DATABASE_URL: LIVE, PREVIEW_DATABASE_URL: TRIAL }), TRIAL)
  assert.equal(databaseUrl({ DATABASE_URL: LIVE }), LIVE)
})
