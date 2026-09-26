import { NextResponse } from 'next/server'

// PepMed 2026 is over (Sep 17-18 2026). Every route that takes money or hands
// out a seat answers with this instead, so an old link, a bookmarked form or a
// stale tab cannot sell anything for an event that has already happened.
//
// This is the server-side half. The pages themselves redirect home (see
// next.config.mjs), but hiding a page does not stop a POST, so the routes
// check this too. The code behind them stays in the tree: receipts, the Stripe
// webhook, the shop pickup desk and /admin all share it, and the next congress
// can turn sales back on by flipping this one value.
export const SALES_CLOSED = true

export function salesClosedResponse() {
  return NextResponse.json(
    {
      error:
        'PepMed 2026 has concluded, so registration and purchases are closed. The next PepMed Congress will be announced soon.',
      code: 'sales_closed',
    },
    { status: 410 },
  )
}
