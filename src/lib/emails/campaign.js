// The campaign email — the one broadcast template, shared by the preview in
// /admin, the test send, and the real send, so what the organiser approves on
// screen is byte-for-byte what lands in the inbox.
//
// The body is authored as HTML in the dashboard. Everything around it (the
// wordmark, the footer, the unsubscribe line) lives here so no campaign can go
// out without it.

export const MERGE_TAGS = [
  { tag: '{{firstName}}', description: 'First name — "there" when unknown' },
  { tag: '{{lastName}}', description: 'Last name — blank when unknown' },
  { tag: '{{fullName}}', description: 'Full name — "there" when unknown' },
  { tag: '{{email}}', description: 'Their email address' },
  { tag: '{{organization}}', description: 'Organization — blank when unknown' },
  // Link tags. The footer's opt-out is fixed and always present, but a
  // campaign often wants the same link in the body — "if these emails aren't
  // useful, unsubscribe here" reads better mid-letter than in 11px grey at the
  // bottom, and some sends are worth ending on a real call to action. Each one
  // resolves per recipient at send time, exactly like the footer link does,
  // so nothing here is a URL an author has to paste and keep up to date.
  { tag: '{{unsubscribeUrl}}', description: 'Their own signed opt-out link — put it anywhere in the body' },
  { tag: '{{registerUrl}}', description: 'The registration page' },
  { tag: '{{siteUrl}}', description: 'The conference site' },
]

// Stands in for a real recipient when the audience is still empty, so the
// preview never shows raw {{firstName}} placeholders.
export const SAMPLE_RECIPIENT = {
  email: 'sample.attendee@example.com',
  firstName: 'Jane',
  lastName: 'Doe',
  organization: 'Example Health',
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// Email clients drop scripts and event handlers anyway; stripping them here
// means the in-dashboard preview iframe renders the same inert document the
// recipient will see, and a pasted-in snippet can't run inside /admin.
function stripActiveContent(html) {
  return String(html || '')
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, '')
    .replace(/<script\b[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, '')
    .replace(/javascript:/gi, '')
}

function mergeValues(recipient = {}, urls = {}) {
  const firstName = (recipient.firstName || '').trim()
  const lastName = (recipient.lastName || '').trim()
  const fullName = [firstName, lastName].filter(Boolean).join(' ')
  const site = String(urls.site || '').replace(/\/+$/, '')

  return {
    '{{firstName}}': firstName || 'there',
    '{{lastName}}': lastName,
    '{{fullName}}': fullName || 'there',
    '{{email}}': recipient.email || '',
    '{{organization}}': recipient.organization || '',
    '{{unsubscribeUrl}}': urls.unsubscribe || '',
    '{{registerUrl}}': site ? `${site}/register` : '',
    '{{siteUrl}}': site,
  }
}

// `escape` is off for the subject line, which is plain text and must not gain
// &amp; entities, and on for anything dropped into HTML — including URLs, whose
// query separators have to become &amp; inside an href to be valid HTML.
//
// A tag whose value is empty is dropped rather than left as literal
// `{{registerUrl}}` text: an unresolvable tag in a sent email is a bug the
// recipient reads, and an empty href is a link that goes nowhere quietly.
export function applyMergeTags(text, recipient, { escape = true, urls = {} } = {}) {
  const values = mergeValues(recipient, urls)

  return String(text || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (match, name) => {
    const key = `{{${name}}}`
    if (!(key in values)) return match
    return escape ? escapeHtml(values[key]) : values[key]
  })
}

// Someone writing plain paragraphs shouldn't have to know HTML to get readable
// spacing. If the body has no tags at all, blank lines become paragraphs; the
// moment it contains markup, it is passed through untouched.
export function normalizeBody(body) {
  const source = String(body || '').trim()
  if (!source) return ''
  if (/<[a-z][\s\S]*>/i.test(source)) return source

  return source
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br />')}</p>`)
    .join('\n')
}

// A body that opens with this marker is a finished, edge-to-edge design and
// brings its own width, colour and spacing. It is rendered without the padded
// white card and the wordmark above it — but never without the footer below,
// because that is where the unsubscribe link lives.
const FULL_BLEED_MARKER = /^\s*<!--\s*full-bleed\s*-->/i

export function isFullBleed(bodyHtml) {
  return FULL_BLEED_MARKER.test(String(bodyHtml || ''))
}

export function renderCampaignHtml({ bodyHtml, preheader = '', recipient, unsubscribeUrl: unsubUrl, siteUrl = '' }) {
  const urls = { unsubscribe: unsubUrl, site: siteUrl }
  const body = stripActiveContent(applyMergeTags(normalizeBody(bodyHtml), recipient, { urls }))
  const preheaderText = applyMergeTags(preheader, recipient, { urls })

  const footerNote = `You are receiving this because you registered, joined the waitlist, RSVPd to an event, signed up for
        hearing updates, or contacted the American Academy of Peptide Medicine.
        ${unsubUrl ? `<a href="${escapeHtml(unsubUrl)}" style="color: #7A8B9C;">Unsubscribe</a>` : '<span>Unsubscribe link appears on the real send.</span>'}`

  if (isFullBleed(bodyHtml)) {
    return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
  </head>
  <body style="margin: 0; padding: 0; background: #0B1B29;">
    ${preheaderText ? `<div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${preheaderText}</div>` : ''}
    ${body}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background: #0B1B29;">
      <tr>
        <td align="center" style="padding: 0 20px 32px;">
          <div style="max-width: 600px; margin: 0 auto; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 11px; line-height: 1.6; color: #5A7086; text-align: center;">
            <p style="margin: 0 0 8px;">
              American Academy of Peptide Medicine<br />
              PepMed 2026 Regenerative Health World Congress · September 17–18, 2026 · Washington, DC
            </p>
            <p style="margin: 0;">${footerNote}</p>
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`
  }

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
  </head>
  <body style="margin: 0; padding: 0; background: #F6F8FA;">
    ${preheaderText ? `<div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">${preheaderText}</div>` : ''}
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #FFFFFF; color: #1A2B3C; font-size: 15px; line-height: 1.7;">
      <p style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.16em; color: #0b2a4a; margin: 0 0 32px;">
        PepMed 2026
      </p>

      ${body}

      <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 40px 0 24px;" />
      <p style="font-size: 11px; color: #7A8B9C; line-height: 1.6; margin: 0 0 8px;">
        American Academy of Peptide Medicine<br />
        PepMed 2026 Regenerative Health World Congress · September 17–18, 2026 · Washington, DC
      </p>
      <p style="font-size: 11px; color: #7A8B9C; line-height: 1.6; margin: 0;">
        ${footerNote}
      </p>
    </div>
  </body>
</html>`
}

// A text/plain alternative goes out with every campaign: HTML-only mail scores
// worse with spam filters and is unreadable in text-only clients.
export function renderCampaignText({ bodyHtml, recipient, unsubscribeUrl: unsubUrl, siteUrl = '' }) {
  const body = applyMergeTags(normalizeBody(bodyHtml), recipient, {
    escape: false,
    urls: { unsubscribe: unsubUrl, site: siteUrl },
  })

  const text = body
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '$2 ($1)')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  const footer = [
    '—',
    'American Academy of Peptide Medicine',
    'PepMed 2026 · September 17–18, 2026 · Washington, DC',
    unsubUrl ? `Unsubscribe: ${unsubUrl}` : '',
  ].filter(Boolean).join('\n')

  return `${text}\n\n${footer}`
}
