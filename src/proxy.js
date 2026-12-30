import { NextResponse } from 'next/server'
import {
  ATTRIBUTION_COOKIE,
  ATTRIBUTION_MAX_AGE,
  CODE_COOKIE,
  attributionFromParams,
  codeFromParams,
  serializeAttribution,
} from '@/lib/attribution'
import { hasAdminSession, matchedPassword, offeredPassword } from '@/lib/admin-auth'
import { clientIp } from '@/lib/client-ip'
import { guessGuard, refusal } from '@/lib/guess-guard'

const judgeAdmin = guessGuard()

// The one door in front of every /api/admin address, so an endpoint added later
// is behind it without anybody remembering. Each route still checks the
// password itself; this is what stops the password being guessed.
function adminDoor(request) {
  // Already signed in: somebody else guessing from the same office must not lock
  // this person out.
  if (hasAdminSession(request)) return NextResponse.next()

  const verdict = judgeAdmin(
    clientIp(request.headers),
    offeredPassword(request),
    () => matchedPassword(request) !== null,
  )
  return refusal(verdict) || NextResponse.next()
}

// Captures marketing attribution at the door.
//
// This has to happen here rather than on the registration page, because the
// homepage's calls to action are bare `<a href="/register">` anchors that drop
// the query string. Someone landing on a tagged homepage link and then clicking
// "Register" arrives at /register with no UTMs at all, so reading them on that
// page would miss most tagged traffic. The proxy sees the first request, before
// any of that.
//
// Named proxy.js, not middleware.js: Next 16 renamed the convention and warns
// on the old name.
//
// The cookie is HttpOnly: it is read by /api/checkout on the server and is not
// the client's business. That also means a visitor cannot forge someone else's
// attribution by editing it from the console.

export function proxy(request) {
  if (/^\/api\/admin(\/|$)/.test(request.nextUrl.pathname)) return adminDoor(request)

  const { searchParams } = request.nextUrl
  const attribution = attributionFromParams(searchParams)
  const code = codeFromParams(searchParams)

  // Two independent concerns, handled independently on purpose. A sponsor may
  // publish a link with a code and no UTMs, or UTMs and no code, and each has
  // to work on its own.
  if (!attribution && !code) return NextResponse.next()

  const response = NextResponse.next()

  const shared = {
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: ATTRIBUTION_MAX_AGE,
  }

  // First touch wins for ATTRIBUTION. A prospect who arrives on a sponsor's
  // link, leaves, then returns a week later through a Google search is still
  // that sponsor's — the sponsor is what caused the registration. Overwriting
  // here would hand every conversion to whichever channel happened to be last,
  // which is precisely the question nobody is asking.
  if (attribution && !request.cookies.has(ATTRIBUTION_COOKIE)) {
    response.cookies.set(ATTRIBUTION_COOKIE, serializeAttribution(attribution), {
      ...shared,
      httpOnly: true,
    })
  }

  // The CODE deliberately does NOT follow that rule: the newest one wins.
  //
  // The asymmetry is intentional. Attribution answers "who caused this sale",
  // which is a first-touch question. The code answers "which offer is this
  // visitor acting on right now", which is a last-touch one. Someone who
  // clicks a Cellovian link today should get Cellovian's code applied, even if
  // a Vesalius link first brought them to the site in July — while Vesalius
  // keeps the credit for introducing them.
  //
  // Not HttpOnly: the registration form has to read it back. See
  // src/lib/attribution.js for why that is safe.
  if (code) {
    response.cookies.set(CODE_COOKIE, code, { ...shared, httpOnly: false })
  }

  return response
}

// Page requests, and the panel's own endpoints. Running on the rest of /api
// would be pointless (nobody lands on an endpoint with UTMs) and running on
// static assets would add a cookie check to every image on the page.
export const config = {
  matcher: [
    '/api/admin/:path*',
    '/((?!api|_next/static|_next/image|favicon.ico|images|.*\\.[\\w]+$).*)',
  ],
}
