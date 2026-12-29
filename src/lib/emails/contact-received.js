// The note somebody gets after writing through the contact or the sponsorship
// form. Both post to /api/contact; the topic decides which wording goes out.
//
// Nothing typed into the form is in it, the name included, for the reason
// given in waitlist.js: anyone can type a stranger's address into a public
// form, and this must not carry their words to that stranger in our name.
import { CONFERENCE } from '../../components/ComingSoon/conference.js'
import { topicLabel } from '../contact-topics.js'
import { escapeHtml } from '../escape-html.js'

const WHERE = `${CONFERENCE.dateline}, ${CONFERENCE.venue.join(', ')}`
const FOOTNOTE =
  'You are receiving this because this address was entered on the Heal From Within site. If that was not you, you can ignore this email.'

const CONTACT = {
  subject: 'We received your message',
  title: 'Your message is with us',
  text: 'Thank you for writing to Heal From Within. Someone on the team will read your message and reply to you at this address.',
}

const SPONSORSHIP = {
  subject: 'We received your sponsorship inquiry',
  title: 'Your inquiry is with us',
  text: 'Thank you for your interest in sponsoring Heal From Within. Someone on the team will read your inquiry and write back to you at this address about the expo hall.',
}

const ADD = 'If you would like to add anything, just reply to this email.'

export function contactReceivedEmail({ topic, siteUrl }) {
  const copy = topicLabel(topic) === 'Sponsorship' ? SPONSORSHIP : CONTACT

  return {
    subject: copy.subject,
    html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
  </head>
  <body style="margin: 0; padding: 0; background: #E6EBF1;">
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #FFFFFF; color: #0B2A4A; font-size: 16px; line-height: 1.6;">
      <p style="font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 32px;">Heal From Within</p>
      <h1 style="font-size: 26px; line-height: 1.25; margin: 0 0 20px;">${copy.title}</h1>
      <p style="margin: 0 0 16px;">${copy.text}</p>
      <p style="margin: 0 0 28px;">${ADD}</p>
      <p style="margin: 0 0 28px;"><strong>${CONFERENCE.dateline}</strong><br />${CONFERENCE.venue.join('<br />')}</p>
      <p style="margin: 0;"><a href="${escapeHtml(siteUrl)}" style="color: #0B2A4A;">Visit the conference site</a></p>
      <hr style="border: none; border-top: 1px solid #E6EBF1; margin: 40px 0 24px;" />
      <p style="font-size: 13px; color: #526274; margin: 0;">${FOOTNOTE}</p>
    </div>
  </body>
</html>`,
    text: [copy.title, copy.text, ADD, `Heal From Within\n${WHERE}\n${siteUrl}`, FOOTNOTE].join('\n\n'),
  }
}
