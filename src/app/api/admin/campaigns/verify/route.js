import { NextResponse } from 'next/server'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { getRecipients } from '@/lib/campaign-audiences'
import { accountBalance, isReoonConfigured } from '@/lib/reoon'
import {
  collectVerification,
  needingVerification,
  startVerification,
  verificationSummary,
} from '@/lib/email-verification'

// Checking a campaign list before it is sent.
//
// GET  — what is already known about this audience, plus the credit balance
// POST — verify whatever is unverified or stale in it
//
// Verification is a separate, explicit step rather than something the send does
// on its own: a few hundred mailboxes take minutes to probe, which is longer
// than a request may live, and it costs credits. The dashboard runs it, sees
// the verdicts, and only then decides to send.

export const maxDuration = 300

export async function GET(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const audience = new URL(request.url).searchParams.get('audience')
  if (!audience) return NextResponse.json({ error: 'Missing audience' }, { status: 400 })

  // Unfiltered: an address already blocked must still be counted and still be
  // re-checkable, and it is invisible in the filtered list by definition.
  const recipients = await getRecipients(audience, { includeUndeliverable: true })
  const summary = await verificationSummary(recipients.map((r) => r.email))

  let credits = null
  if (isReoonConfigured()) {
    // Informational only — a balance lookup failing must not stop the organiser
    // seeing what is already known about the list.
    credits = await accountBalance()
      .then((b) => ({ daily: b.remaining_daily_credits, instant: b.remaining_instant_credits }))
      .catch(() => null)
  }

  return NextResponse.json({ ...summary, credits })
}

export async function POST(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!isReoonConfigured()) {
    return NextResponse.json(
      { error: 'REOON_API_KEY is not set, so addresses cannot be verified.' },
      { status: 400 }
    )
  }

  const { audience, taskId } = await request.json().catch(() => ({}))

  try {
    // Resuming a run that outlived its first request.
    if (taskId) {
      const run = await collectVerification(taskId)
      return NextResponse.json({
        run,
        summary: audience
          ? await verificationSummary((await getRecipients(audience, { includeUndeliverable: true })).map((r) => r.email))
          : null,
      })
    }

    if (!audience) return NextResponse.json({ error: 'Missing audience' }, { status: 400 })

    const recipients = await getRecipients(audience, { includeUndeliverable: true })
    const pending = await needingVerification(recipients.map((r) => r.email))

    // `run` is about this verification pass, `summary` about the whole list —
    // kept apart because both carry a "total" and merging them would quietly
    // report the wrong one.
    if (pending.length === 0) {
      return NextResponse.json({
        run: { done: true, saved: 0, alreadyVerified: true },
        summary: await verificationSummary(recipients.map((r) => r.email)),
      })
    }

    const task = await startVerification(pending, 'pepmed-campaign')
    const run = await collectVerification(task.taskId)

    return NextResponse.json({
      run: { ...run, submitted: task.submitted, rejected: task.rejected },
      summary: await verificationSummary(recipients.map((r) => r.email)),
    })
  } catch (error) {
    console.error('Verification failed:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
