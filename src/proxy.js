import { NextResponse } from 'next/server'
import {
  ATTRIBUTION_COOKIE,
  ATTRIBUTION_MAX_AGE,
  attributionFromParams,
  serializeAttribution,
} from '@/lib/attribution'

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
  const attribution = attributionFromParams(request.nextUrl.searchParams)
  if (!attribution) return NextResponse.next()

  // First touch wins. A prospect who arrives on a sponsor's link, leaves, then
  // returns a week later through a Google search is still that sponsor's — the
  // sponsor is what caused the registration. Overwriting here would hand every
  // conversion to whichever channel happened to be last, which is precisely the
  // question nobody is asking.
  if (request.cookies.has(ATTRIBUTION_COOKIE)) return NextResponse.next()

  const response = NextResponse.next()
  response.cookies.set(ATTRIBUTION_COOKIE, serializeAttribution(attribution), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: ATTRIBUTION_MAX_AGE,
  })

  return response
}

// Page requests only. Running on /api would be pointless (nobody lands on an
// endpoint with UTMs) and running on static assets would add a cookie check to
// every image on the page.
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|images|.*\\.[\\w]+$).*)'],
}
