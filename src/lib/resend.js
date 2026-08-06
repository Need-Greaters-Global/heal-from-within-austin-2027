import { Resend } from 'resend'

export const resend = new Resend(process.env.RESEND_API_KEY)

// Sender for every transactional email. `pepmed.org` is verified in Resend, so
// this reaches real attendees — the old `onboarding@resend.dev` sandbox address
// only ever delivered to the Resend account owner.
export const EMAIL_FROM = process.env.EMAIL_FROM || 'PepMed 2026 <noreply@pepmed.org>'

// Internal notifications (new registration, contact form, sponsor inquiry) go
// to the whole organizing side. Override with a comma-separated ADMIN_EMAIL.
export const ADMIN_TO = (process.env.ADMIN_EMAIL || 'alifiratcobanoglu@gmail.com,sara@right-hand-co.com')
  .split(',')
  .map((address) => address.trim())
  .filter(Boolean)

// resend.emails.send() does NOT throw when the API rejects a message — it
// resolves with `{ data: null, error }`. Awaiting it therefore looks like
// success no matter what, which is how confirmation emails went missing
// without anything in the logs. Every send goes through this instead.
export async function sendEmail(options) {
  const { data, error } = await resend.emails.send(options)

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
