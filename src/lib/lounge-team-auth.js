import { safeEqual } from '@/lib/admin-auth'

// The Wellness Lounge team's own login — Sara's Sep 3 2026 scope asks for a
// "separate login and URL for the wellness provider's team". Their password
// opens the day-of list at /lounge/team and nothing else; the admin
// credentials also work there, so the organisers need not keep a second one.
export function isLoungeTeamAuthorized(request) {
  const header = request.headers.get('authorization') || ''
  const provided = header.startsWith('Bearer ') ? header.slice(7) : header
  if (!provided) return false

  return [process.env.LOUNGE_TEAM_PASSWORD, process.env.ADMIN_PASSWORD, process.env.ADMIN_SECRET]
    .filter(Boolean)
    .some((expected) => safeEqual(provided, expected))
}
