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
