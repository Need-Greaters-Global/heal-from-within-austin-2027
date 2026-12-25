// The note somebody gets the moment they join the announcement list.
//
// Neither the name nor anything else from the form is in it. Anyone can type a
// stranger's address into a public form, so whatever the form could put in this
// email, a spammer could send to that stranger in our name.
import { CONFERENCE } from '../../components/ComingSoon/conference.js'
import { escapeHtml } from '../escape-html.js'

const WHERE = `${CONFERENCE.dateline}, ${CONFERENCE.venue.join(', ')}`

export function waitlistEmail({ unsubscribeUrl, siteUrl, registrationOpen = false }) {
  const next = registrationOpen
    ? 'We will write as speakers and the agenda are confirmed. Registration is already open on the conference site.'
    : 'We will write when registration opens, and as speakers and the agenda are confirmed.'
  const unsubscribe = escapeHtml(unsubscribeUrl)
  const site = escapeHtml(siteUrl)

  return {
    subject: 'You are on the Heal From Within list',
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
      <h1 style="font-size: 26px; line-height: 1.25; margin: 0 0 20px;">You are on the list</h1>
      <p style="margin: 0 0 16px;">Thank you for joining. ${next}</p>
      <p style="margin: 0 0 28px;"><strong>${CONFERENCE.dateline}</strong><br />${CONFERENCE.venue.join('<br />')}</p>
      <p style="margin: 0;"><a href="${site}" style="color: #0B2A4A;">Visit the conference site</a></p>
      <hr style="border: none; border-top: 1px solid #E6EBF1; margin: 40px 0 24px;" />
      <p style="font-size: 13px; color: #526274; margin: 0;">
        You are receiving this because this address was entered on the Heal From Within site. Not you, or changed your mind?
        <a href="${unsubscribe}" style="color: #526274;">Unsubscribe</a>
      </p>
    </div>
  </body>
</html>`,
    text: [
      'You are on the list',
      `Thank you for joining. ${next}`,
      `Heal From Within\n${WHERE}\n${siteUrl}`,
      `You are receiving this because this address was entered on the Heal From Within site. Not you, or changed your mind? Unsubscribe: ${unsubscribeUrl}`,
    ].join('\n\n'),
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  }
}
