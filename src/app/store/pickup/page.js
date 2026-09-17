import ShopTeam from './ShopTeam'
import '../../lounge/lounge.css'
import './pickup.css'

// The Pop-Up Shop booth's own view (Sara, Sep 17 2026): whoever mans the
// booth logs in with the booth password and sees every paid order with its
// pickup code and items, marks each one collected as it goes out. Separate
// from /admin so booth staff never hold the organisers' credentials.
// Unlisted; the URL and password go to the booth directly.
export const metadata = {
  title: 'Pop-Up Shop Pickup',
  robots: { index: false, follow: false, nocache: true },
}

export default function ShopPickupPage() {
  return <ShopTeam />
}
