import { Pool } from 'pg'

// A second, read-only connection — to pepmed.org's database, not this one.
//
// The dinner RSVPs and the PCAC hearing signup list are collected on the
// pepmed.org site, which runs on its own Neon instance (eu-central-1) while
// the congress registration data lives here (us-east-1). They are genuinely
// separate databases, so the dashboard reads the rows across rather than
// copying them: pepmed.org stays the only writer, and nothing here can drift
// out of date or, worse, overwrite it.
//
// Missing credentials are not a failure. The tabs then say so and stay empty,
// the same way the waitlist tab tolerates its table being absent.

const globalForPepmed = globalThis

function createPool() {
  const connectionString = process.env.PEPMED_ORG_DATABASE_URL
  if (!connectionString) return null

  return new Pool({
    connectionString,
    // Two admin tabs, not a traffic path — and the instance is a region away,
    // so give the handshake room before giving up.
    max: 2,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 8000,
  })
}

// `undefined` means "not decided yet"; `null` means "decided, and there is no
// connection string". Without that distinction a missing env var would rebuild
// the pool on every request.
function getPool() {
  if (globalForPepmed.pepmedPool === undefined) {
    globalForPepmed.pepmedPool = createPool()
  }
  return globalForPepmed.pepmedPool
}

export function isPepmedConfigured() {
  return Boolean(process.env.PEPMED_ORG_DATABASE_URL)
}

/**
 * Runs a single statement against the pepmed.org database inside a read-only
 * transaction, so a typo in a query here can never write to another site's
 * data. Returns the rows; throws if the database is unreachable.
 */
export async function pepmedQuery(text, params = []) {
  const pool = getPool()
  if (!pool) return []

  const client = await pool.connect()
  try {
    await client.query('BEGIN READ ONLY')
    const result = await client.query(text, params)
    await client.query('COMMIT')
    return result.rows
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    client.release()
  }
}
