import { prisma } from '@/lib/prisma'
import { Prisma } from '@/generated/prisma'
import { normalizeEmail } from '@/lib/unsubscribe'
import { createBulkTask, getBulkResult, isReoonConfigured } from '@/lib/reoon'

// Which verdicts actually stop a campaign, and remembering the answer.
//
// The point of verifying is bounce rate: too many dead addresses and the
// sending domain's reputation goes, taking the registration confirmations down
// with it. But over-blocking is its own failure — a registrant who paid $750
// should not miss the programme announcement because their hospital's mail
// server refuses to answer a probe.
//
// So only the verdicts that mean "this will bounce or is a trap" stop a send.
// Everything else is delivered and merely reported.

export const BLOCKING_STATUSES = ['invalid', 'disabled', 'disposable', 'spamtrap']

// Delivered, but worth the organiser's attention: catch-all domains accept
// everything and tell you nothing, role accounts (info@, admin@) are shared
// mailboxes, a full inbox may clear by tomorrow, and unknown means the server
// would not say.
export const RISKY_STATUSES = ['catch_all', 'role_account', 'inbox_full', 'unknown']

// A mailbox that existed three months ago may not exist today, and a verdict
// that old is not worth trusting for a send to hundreds of people.
const MAX_AGE_DAYS = 90

export function isBlockingStatus(status) {
  return BLOCKING_STATUSES.includes(status)
}

export function isVerificationConfigured() {
  return isReoonConfigured()
}

function staleBefore() {
  return new Date(Date.now() - MAX_AGE_DAYS * 24 * 60 * 60 * 1000)
}

// Every address whose last verdict says do not send. Read on every campaign
// send, next to the opt-out list.
export async function blockedEmails() {
  const rows = await prisma.emailVerification.findMany({
    where: { status: { in: BLOCKING_STATUSES } },
    select: { email: true },
  })

  return new Set(rows.map((row) => normalizeEmail(row.email)))
}

// What the dashboard shows about a list before the organiser commits to it.
export async function verificationSummary(emails) {
  const wanted = [...new Set(emails.map(normalizeEmail))]

  const rows = await prisma.emailVerification.findMany({
    where: { email: { in: wanted } },
  })

  const cutoff = staleBefore()
  const byStatus = {}
  let fresh = 0
  let stale = 0
  let blocked = 0
  let risky = 0

  for (const row of rows) {
    if (row.checkedAt < cutoff) {
      stale++
      continue
    }

    fresh++
    byStatus[row.status] = (byStatus[row.status] || 0) + 1
    if (isBlockingStatus(row.status)) blocked++
    else if (RISKY_STATUSES.includes(row.status)) risky++
  }

  return {
    total: wanted.length,
    verified: fresh,
    // Never checked, or checked too long ago to trust — both need a run.
    unverified: wanted.length - fresh,
    stale,
    blocked,
    risky,
    byStatus,
    configured: isVerificationConfigured(),
  }
}

// The addresses a run would actually spend credits on.
export async function needingVerification(emails) {
  const wanted = [...new Set(emails.map(normalizeEmail))]

  const known = await prisma.emailVerification.findMany({
    where: { email: { in: wanted }, checkedAt: { gte: staleBefore() } },
    select: { email: true },
  })

  const fresh = new Set(known.map((row) => normalizeEmail(row.email)))

  return wanted.filter((email) => !fresh.has(email))
}

export async function startVerification(emails, name) {
  if (emails.length === 0) throw new Error('Nothing to verify.')
  return createBulkTask(emails, name)
}

// One multi-row upsert per chunk.
//
// This was a transaction of individual upserts, which is the obvious way to
// write it and does not survive contact with a real list: 55 addresses took
// longer than Postgres's five-second interactive transaction limit, the whole
// batch rolled back, and the credits had already been spent at Reoon — checked
// mailboxes, nothing saved. One statement per few hundred rows instead.
async function saveResults(results) {
  const rows = Object.entries(results)
    .map(([email, result]) => ({
      email: normalizeEmail(result.email || email),
      status: result.status || 'unknown',
      score: Number.isFinite(result.overall_score) ? result.overall_score : null,
      safeToSend: Boolean(result.is_safe_to_send),
    }))
    .filter((row) => row.email)

  const CHUNK = 500
  for (let i = 0; i < rows.length; i += CHUNK) {
    const values = rows.slice(i, i + CHUNK).map(
      (row) => Prisma.sql`(${row.email}, ${row.status}, ${row.score}, ${row.safeToSend}, NOW())`
    )

    await prisma.$executeRaw`
      INSERT INTO "EmailVerification" ("email", "status", "score", "safeToSend", "checkedAt")
      VALUES ${Prisma.join(values)}
      ON CONFLICT ("email") DO UPDATE SET
        "status"     = EXCLUDED."status",
        "score"      = EXCLUDED."score",
        "safeToSend" = EXCLUDED."safeToSend",
        "checkedAt"  = EXCLUDED."checkedAt"`
  }

  return rows.length
}

// Polls a running task, saving whatever has been decided so far. Returns before
// the task finishes if the budget runs out — the caller (a serverless function
// with a ceiling) hands the task id back to the dashboard, which asks again.
export async function collectVerification(taskId, { budgetMs = 200000, intervalMs = 5000 } = {}) {
  const deadline = Date.now() + budgetMs

  for (;;) {
    const result = await getBulkResult(taskId)

    if (result.done) {
      const saved = await saveResults(result.results)
      return { done: true, saved, progress: 100, checked: result.checked, total: result.total }
    }

    if (Date.now() >= deadline) {
      // Partial results are still worth keeping; the next poll re-saves them
      // along with the rest.
      const saved = await saveResults(result.results)
      return { done: false, saved, progress: result.progress, checked: result.checked, total: result.total, taskId }
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs))
  }
}
