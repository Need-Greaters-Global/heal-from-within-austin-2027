// The two emails /admin sends to a sponsor. What the team types in the note
// and what the sponsor typed in the form are both escaped: neither is markup.
import { CONFERENCE } from '../../components/ComingSoon/conference.js'
import { escapeHtml } from '../escape-html.js'

const PLACE = CONFERENCE.venue.join(', ')
const SIGN_OFF = ['Best regards,', 'The Heal From Within team', CONFERENCE.contact.email]

export const FOLLOW_UP_SUBJECT = 'Sponsoring Heal From Within'
export const FOLLOW_UP_SIGN_OFF = SIGN_OFF

const DEFAULT_NOTE =
  'Thank you for your interest in sponsoring Heal From Within. We would love to talk about how we can work together.'

const lines = (value) => escapeHtml(value).replace(/\r?\n/g, '<br />')

function layout(body) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
  </head>
  <body style="margin: 0; padding: 0; background: #E6EBF1;">
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #FFFFFF; color: #0B2A4A; font-size: 16px; line-height: 1.6;">
      <p style="font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 32px;">Heal From Within</p>
      ${body}
      <p style="margin: 28px 0 0;">${SIGN_OFF.join('<br />')}</p>
      <hr style="border: none; border-top: 1px solid #E6EBF1; margin: 40px 0 24px;" />
      <p style="font-size: 13px; color: #526274; margin: 0;">${CONFERENCE.dateline}, ${PLACE}</p>
    </div>
  </body>
</html>`
}

const foot = `${SIGN_OFF.join('\n')}\n\n${CONFERENCE.dateline}, ${PLACE}`

export function sponsorFollowUpEmail({ contactName, note }) {
  const text = note?.trim() || DEFAULT_NOTE
  return {
    subject: FOLLOW_UP_SUBJECT,
    html: layout(`<p style="margin: 0 0 16px;">Dear ${escapeHtml(contactName)},</p>
      <p style="margin: 0;">${lines(text)}</p>`),
    text: `Dear ${contactName},\n\n${text}\n\n${foot}`,
  }
}

export function sponsorPaymentEmail({ contactName, companyName, tier, amount, url }) {
  const price = `$${(amount / 100).toLocaleString('en-US')}`
  const intro = `Thank you for sponsoring Heal From Within. You can complete the payment for your ${tier} sponsorship with the link below. It expires in 24 hours.`
  return {
    subject: `Your ${tier} sponsorship of Heal From Within`,
    html: layout(`<p style="margin: 0 0 16px;">Dear ${escapeHtml(contactName)},</p>
      <p style="margin: 0 0 24px;">${escapeHtml(intro)}</p>
      <p style="margin: 0 0 28px;"><strong>Company:</strong> ${escapeHtml(companyName)}<br /><strong>Package:</strong> ${escapeHtml(tier)}<br /><strong>Amount:</strong> ${price}</p>
      <p style="margin: 0;"><a href="${escapeHtml(url)}" style="display: inline-block; background: #0B2A4A; color: #FFFFFF; padding: 14px 28px; border-radius: 999px; text-decoration: none; font-weight: 600;">Complete payment</a></p>`),
    text: `Dear ${contactName},\n\n${intro}\n\nCompany: ${companyName}\nPackage: ${tier}\nAmount: ${price}\n\n${url}\n\n${foot}`,
  }
}
