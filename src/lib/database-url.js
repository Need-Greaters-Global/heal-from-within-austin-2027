// Which database this copy of the site talks to.
//
// Preview deployments used to share the live database, so a trial sign-up or a
// trial speaker landed among the real ones. A preview now has its own, and
// refuses to start without it: falling back to the live one would bring the old
// problem back without anybody noticing.
export function databaseUrl(env = process.env) {
  if (env.VERCEL_ENV === 'production') return env.DATABASE_URL
  if (env.PREVIEW_DATABASE_URL) return env.PREVIEW_DATABASE_URL
  if (env.VERCEL_ENV === 'preview') {
    throw new Error('PREVIEW_DATABASE_URL is not set: a preview must not use the live database.')
  }
  return env.DATABASE_URL
}
