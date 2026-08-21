import { NextResponse } from 'next/server'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { getRecipients } from '@/lib/campaign-audiences'
import { unsubscribeUrl } from '@/lib/unsubscribe'
import { siteUrl } from '@/lib/site-url'
import {
  applyMergeTags,
  renderCampaignHtml,
  renderCampaignText,
  SAMPLE_RECIPIENT,
} from '@/lib/emails/campaign'

// The draft, rendered exactly as it will be sent.
//
// The dashboard could assemble this in the browser, but then the preview would
// be a second implementation of the template and could drift from the real one.
// It goes through the same renderer the send route uses, against a real person
// from the chosen list, so merge tags are checked against real data.

export async function POST(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { subject = '', bodyHtml = '', preheader = '', audience, recipientIndex = 0 } =
    await request.json().catch(() => ({}))

  let recipients = []
  let audienceError = null
  try {
    recipients = audience ? await getRecipients(audience) : []
  } catch (error) {
    audienceError = error.message
  }

  // Falls back to a stand-in so an empty list still previews rather than
  // showing raw {{firstName}} placeholders.
  const samples = recipients.slice(0, 5)
  const recipient = samples[recipientIndex] || samples[0] || SAMPLE_RECIPIENT
  const isRealRecipient = samples.length > 0

  // Signed for the stand-in address, never for the real person the preview is
  // rendered against: an unsubscribe link works the instant it is clicked, and
  // the organiser reading their own draft must not be one stray click away from
  // dropping an attendee off the list.
  const origin = siteUrl(request)
  const unsubUrl = unsubscribeUrl(origin, SAMPLE_RECIPIENT.email)
  const urls = { unsubscribe: unsubUrl, site: origin }

  return NextResponse.json({
    subject: applyMergeTags(subject, recipient, { escape: false, urls }),
    html: renderCampaignHtml({ bodyHtml, preheader, recipient, unsubscribeUrl: unsubUrl, siteUrl: origin }),
    text: renderCampaignText({ bodyHtml, recipient, unsubscribeUrl: unsubUrl, siteUrl: origin }),
    recipient,
    isRealRecipient,
    samples,
    recipientCount: recipients.length,
    audienceError,
  })
}
