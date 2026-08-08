// Reoon Email Verifier — the raw API, nothing else.
//
// Policy (which verdicts stop a send), caching and everything database-shaped
// live in src/lib/email-verification.js. This file only knows how to ask.
//
// Quick mode is deliberately unused. It checks syntax and MX and nothing more,
// so an address that has never existed at a real domain comes back "valid" —
// measured, not assumed. Only power mode looks at the mailbox itself.

const BASE = 'https://emailverifier.reoon.com/api/v1'

function apiKey() {
  const key = process.env.REOON_API_KEY
  if (!key) throw new Error('REOON_API_KEY is not set, so addresses cannot be verified.')
  return key
}

export function isReoonConfigured() {
  return Boolean(process.env.REOON_API_KEY)
}

async function request(url, init, timeoutMs = 60000) {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) })
  const body = await response.json().catch(() => null)

  if (!response.ok || !body) {
    throw new Error(`Reoon returned ${response.status}${body?.reason ? ` — ${body.reason}` : ''}`)
  }

  return body
}

export async function accountBalance() {
  return request(`${BASE}/check-account-balance/?key=${encodeURIComponent(apiKey())}`, { method: 'GET' }, 20000)
}

// Up to 50,000 addresses per task. Returns the task id to poll.
export async function createBulkTask(emails, name = 'pepmed-campaign') {
  const body = await request(`${BASE}/create-bulk-verification-task/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // The name is capped at 25 characters by the API.
    body: JSON.stringify({ name: name.slice(0, 25), emails, key: apiKey() }),
  })

  if (!body.task_id) throw new Error('Reoon accepted the list but returned no task id.')

  return {
    taskId: String(body.task_id),
    submitted: body.count_submitted ?? emails.length,
    rejected: body.count_rejected_emails ?? 0,
    duplicates: body.count_duplicates_removed ?? 0,
  }
}

// `status` is 'completed' when every address has been checked; until then
// `progress_percentage` moves. `results` is keyed by the address, and each
// value carries the same fields as a single power-mode verification.
export async function getBulkResult(taskId) {
  const body = await request(
    `${BASE}/get-result-bulk-verification-task/?key=${encodeURIComponent(apiKey())}&task_id=${encodeURIComponent(taskId)}`,
    { method: 'GET' },
    60000
  )

  return {
    done: body.status === 'completed',
    progress: body.progress_percentage ?? 0,
    checked: body.count_checked ?? 0,
    total: body.count_total ?? 0,
    results: body.results || {},
  }
}
