import { safeEqual } from '@/lib/admin-auth'

// The Pop-Up Shop booth's own login. Sara, Sep 17 2026 (day one, by text):
// "make sure that Dakota has access to seeing who has purchased things in the
// store" and can verify a receipt at the booth. Same shape as the Wellness
// Lounge team login: the booth password opens /store/pickup and nothing else,
// so whoever mans the booth never holds the organisers' admin credentials.
// The admin credentials also work there.
export function isShopTeamAuthorized(request) {
  const header = request.headers.get('authorization') || ''
  const provided = header.startsWith('Bearer ') ? header.slice(7) : header
  if (!provided) return false

  return [process.env.SHOP_TEAM_PASSWORD, process.env.ADMIN_PASSWORD, process.env.ADMIN_SECRET]
    .filter(Boolean)
    .some((expected) => safeEqual(provided, expected))
}
