import { Resend } from 'resend'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import { withLogo } from '@/lib/emails/logo'

// Built on first use, not at import.
//
// `new Resend(undefined)` throws, and this module is imported at the top of
// /api/contact and every other route that sends mail. With no RESEND_API_KEY
// in the environment the throw happened while the route module was being
// loaded, before any of its own code ran: the route answered an HTML 500 crash
// page instead of its JSON, its try/catch never saw it, and the log said
// "Missing API key" with no mention of which request died. That is the state
// the Austin site is in right now, because it has no .env yet.
//
// Deferring the construction puts the failure inside the request, where
// notifyAdmins already catches it and the contact message is stored anyway.
let client = null

function getClient() {
  if (!client) {
    const key = process.env.RESEND_API_KEY
    if (!key) throw new Error('RESEND_API_KEY is not set, so no email can be sent.')
    client = new Resend(key)
  }
  return client
}

// Kept as a value export because callers reach into it (resend.emails.send,
// resend.batch.send). Each property read builds the client if it has to.
export const resend = new Proxy(
  {},
  {
    get(_target, property) {
      return getClient()[property]
    },
  },
)

// Sender for every email, written as 'Heal From Within <address>'. There is no
// fallback on purpose: the old one was the first conference's address, so a
// missing setting would have sent Austin's mail out under PepMed's name.
export const EMAIL_FROM = process.env.EMAIL_FROM?.trim() || ''

// Where an answer to any of our emails goes: a mailbox somebody reads, which
// the sending address may not be.
export const REPLY_TO = process.env.CAMPAIGN_REPLY_TO || CONFERENCE.contact.email

// Internal notifications (new registration, contact form, sponsor inquiry) go
// to the whole organizing side. Comma-separated, from ADMIN_EMAIL.
//
// The two real addresses used to sit here as a literal fallback. They came out
// when this repository was made public: one of them is a client's own work
// address, and a mailbox printed in a public repository is a mailbox that gets
// harvested. Unset, this is empty and notifyAdmins logs instead of sending,
// which is what already happens wherever RESEND_API_KEY is missing.
export const ADMIN_TO = (process.env.ADMIN_EMAIL || '')
  .split(',')
  .map((address) => address.trim())
  .filter(Boolean)

// resend.emails.send() does NOT throw when the API rejects a message — it
// resolves with `{ data: null, error }`. Awaiting it therefore looks like
// success no matter what, which is how confirmation emails went missing
// without anything in the logs. Every send goes through this instead.
export async function sendEmail(options) {
  if (!options.from) throw new Error('EMAIL_FROM is not set, so no email can be sent.')

  const { data, error } = await resend.emails.send({ replyTo: REPLY_TO, ...withLogo(options) })

  if (error) {
    const recipients = [].concat(options.to).join(', ')
    throw new Error(`Resend rejected the email to ${recipients}: ${error.message || error.name || 'unknown error'}`)
  }

  return data
}

// For internal notifications sitting behind data that is already safely stored
// (contact messages, sponsor inquiries): the visitor's submission succeeded, so
// a mail outage must not be reported to them as a failure. The record is in the
// database and shows up in /admin regardless — surface the problem in the logs.
export async function notifyAdmins(options) {
  try {
    return await sendEmail(options)
  } catch (error) {
    console.error('Admin notification failed (the record was still saved):', error.message)
    return null
  }
}
