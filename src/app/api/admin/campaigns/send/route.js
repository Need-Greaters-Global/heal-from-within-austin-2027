import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { resend, sendEmail, EMAIL_FROM } from '@/lib/resend'
import { getRecipients } from '@/lib/campaign-audiences'
import { unsubscribeUrl } from '@/lib/unsubscribe'
import { siteUrl } from '@/lib/site-url'
import {
  applyMergeTags,
  renderCampaignHtml,
  renderCampaignText,
  SAMPLE_RECIPIENT,
} from '@/lib/emails/campaign'

// Sending a campaign.
//
// Two modes. `test` puts one copy in the organiser's own inbox, rendered
// against real list data — the last check before anything reaches attendees.
// `live` mails the whole audience, and is deliberately awkward: the campaign
// must already be saved, the client must echo back the exact recipient count it
// showed on the button, and the row is claimed atomically so a double-click or
// a retried request cannot mail the list twice.

export const maxDuration = 300

// Resend takes 100 messages per batch call and rate-limits requests, so the
// batches are paced. 5,000 is ~50 calls — comfortably inside maxDuration, and
// far more than this conference will ever need. Beyond it, split the audience.
const BATCH_SIZE = 100
const BATCH_PAUSE_MS = 600
const MAX_RECIPIENTS = 5000

// Unset, a reply goes to the sending address.
const REPLY_TO = process.env.CAMPAIGN_REPLY_TO || undefined

// `unsubscribeFor` exists for the test send, where the two differ: the message
// is rendered against a real person from the list so merge tags get real data,
// but it is delivered to the organiser — and an unsubscribe link is live the
// moment it is clicked. Minting it for the sampled person meant testing your
// own draft could quietly drop a paying attendee off the list.
function buildMessage(campaign, recipient, origin, unsubscribeFor = recipient.email) {
  const unsubUrl = unsubscribeUrl(origin, unsubscribeFor)

  return {
    from: EMAIL_FROM,
    to: recipient.email,
    replyTo: REPLY_TO,
    subject: applyMergeTags(campaign.subject, recipient, {
      escape: false,
      urls: { unsubscribe: unsubUrl, site: origin },
    }),
    html: renderCampaignHtml({
      bodyHtml: campaign.bodyHtml,
      preheader: campaign.preheader,
      recipient,
      unsubscribeUrl: unsubUrl,
      siteUrl: origin,
    }),
    text: renderCampaignText({
      bodyHtml: campaign.bodyHtml,
      recipient,
      unsubscribeUrl: unsubUrl,
      siteUrl: origin,
    }),
    // Puts the one-click unsubscribe in Gmail's and Outlook's own UI, which is
    // what keeps a bulk send out of the spam folder.
    headers: {
      'List-Unsubscribe': `<${unsubUrl}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  }
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function sendTest({ campaign, testEmail, origin }) {
  if (!testEmail?.includes('@')) {
    return NextResponse.json({ error: 'Enter a valid address to send the test to.' }, { status: 400 })
  }

  // Rendered against a real person from the list where possible, so merge tags
  // are exercised with real data rather than a placeholder.
  const [firstRecipient] = await getRecipients(campaign.audience).catch(() => [])
  const recipient = firstRecipient || SAMPLE_RECIPIENT

  const message = buildMessage(campaign, recipient, origin, testEmail.trim())

  await sendEmail({
    ...message,
    to: testEmail.trim(),
    subject: `[TEST] ${message.subject}`,
  })

  if (campaign.id) {
    await prisma.emailCampaign.update({
      where: { id: campaign.id },
      data: { testSentAt: new Date() },
    })
  }

  return NextResponse.json({
    mode: 'test',
    sentTo: testEmail.trim(),
    renderedFor: recipient.email,
    usedSampleData: !firstRecipient,
  })
}

async function sendLive({ id, confirm, origin }) {
  const campaign = await prisma.emailCampaign.findUnique({ where: { id } })
  if (!campaign) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  if (campaign.status === 'sent') {
    return NextResponse.json({ error: 'This campaign has already been sent.' }, { status: 409 })
  }
  if (campaign.status === 'sending') {
    return NextResponse.json({ error: 'This campaign is already going out.' }, { status: 409 })
  }

  const recipients = await getRecipients(campaign.audience)

  if (recipients.length === 0) {
    return NextResponse.json({ error: 'That audience is empty — nothing to send.' }, { status: 400 })
  }
  if (recipients.length > MAX_RECIPIENTS) {
    return NextResponse.json(
      { error: `${recipients.length} recipients is over the ${MAX_RECIPIENTS} limit for a single send.` },
      { status: 400 }
    )
  }
  // The dashboard sends back the count it printed on the button. A mismatch
  // means the list moved between the confirmation and the click — someone
  // registered, someone unsubscribed — so the organiser re-confirms against the
  // real number instead of mailing a list they never saw.
  if (Number(confirm) !== recipients.length) {
    return NextResponse.json(
      {
        error: `The list changed: it now has ${recipients.length} recipients, not ${confirm}. Check the number and send again.`,
        recipientCount: recipients.length,
      },
      { status: 409 }
    )
  }

  // Claim it. Only one request can move a draft to `sending`.
  const claimed = await prisma.emailCampaign.updateMany({
    where: { id, status: { in: ['draft', 'failed'] } },
    data: { status: 'sending', recipientCount: recipients.length, sentCount: 0, failedCount: 0, lastError: null },
  })

  if (claimed.count === 0) {
    return NextResponse.json({ error: 'This campaign is already going out.' }, { status: 409 })
  }

  let sent = 0
  let failed = 0
  let lastError = null

  try {
    for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
      const chunk = recipients.slice(i, i + BATCH_SIZE)
      const messages = chunk.map((recipient) => buildMessage(campaign, recipient, origin))

      // `permissive` keeps the other 99 going when one address is malformed;
      // strict validation would reject the whole batch.
      const { data, error } = await resend.batch.send(messages, { batchValidation: 'permissive' })

      if (error) {
        failed += chunk.length
        lastError = error.message || error.name || 'Resend rejected the batch'
        console.error(`Campaign ${id}: batch at ${i} failed —`, lastError)
      } else {
        const rejected = data?.errors?.length || 0
        sent += chunk.length - rejected
        failed += rejected
        if (rejected > 0) {
          lastError = data.errors[0].message
          console.error(`Campaign ${id}: ${rejected} address(es) rejected in the batch at ${i}`)
        }
      }

      await prisma.emailCampaign.update({
        where: { id },
        data: { sentCount: sent, failedCount: failed, lastError },
      })

      if (i + BATCH_SIZE < recipients.length) await wait(BATCH_PAUSE_MS)
    }
  } catch (error) {
    // Never leave the row stuck on `sending` — that would block every future
    // attempt with "already going out".
    await prisma.emailCampaign.update({
      where: { id },
      data: {
        status: 'failed',
        sentCount: sent,
        failedCount: recipients.length - sent,
        lastError: error.message,
      },
    })
    throw error
  }

  const campaignRecord = await prisma.emailCampaign.update({
    where: { id },
    data: {
      status: sent > 0 ? 'sent' : 'failed',
      sentAt: sent > 0 ? new Date() : null,
      sentCount: sent,
      failedCount: failed,
      lastError,
    },
  })

  return NextResponse.json({ mode: 'live', campaign: campaignRecord, sent, failed, lastError })
}

export async function POST(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const origin = siteUrl(request)

  try {
    if (body.mode === 'test') {
      // A test can render an unsaved draft, so the campaign may come inline.
      const campaign = body.id
        ? await prisma.emailCampaign.findUnique({ where: { id: body.id } })
        : { subject: body.subject, bodyHtml: body.bodyHtml, preheader: body.preheader, audience: body.audience }

      if (!campaign) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
      if (!campaign.subject?.trim() || !campaign.bodyHtml?.trim()) {
        return NextResponse.json({ error: 'Add a subject and a body before testing.' }, { status: 400 })
      }

      return await sendTest({ campaign, testEmail: body.testEmail, origin })
    }

    if (!body.id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

    return await sendLive({ id: body.id, confirm: body.confirm, origin })
  } catch (error) {
    console.error('Campaign send failed:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
