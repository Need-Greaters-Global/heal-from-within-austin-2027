import { NextResponse } from 'next/server'
import { resolveSponsor, sponsorDestination } from '@/lib/sponsors'

// Sponsor short links: /s/vesalius, /s/cellovian.
//
// Redirects to the tagged registration URL, with the partner's discount code
// already in the query string so /register applies it without the visitor
// typing anything. That last part is the point of the whole route: across the
// 19 live partner codes there had been 5 redemptions total, because "go to the
// site and type CELLOVIANXPEPMED at checkout" is a step most people skip.
//
// Never cached, so the destination stays changeable and scans stay countable.
export const dynamic = 'force-dynamic'

export async function GET(request, { params }) {
  const { slug } = await params
  const sponsor = resolveSponsor(slug)

  // Built from the request's own URL rather than siteUrl(): NEXT_PUBLIC_SITE_URL
  // points at production, which would bounce every preview deployment's traffic
  // to the live site and make this route impossible to test before release.
  const origin = new URL(request.url).origin

  // 302, never 301. A permanent redirect is cached by the browser and the CDN,
  // so the second visit on a link never reaches the server again — the
  // destination becomes permanently unchangeable and any counting of hits
  // silently flatlines. Everything this route exists to do depends on being
  // asked every time.
  return NextResponse.redirect(sponsorDestination(sponsor, origin), 302)
}
