import LoungeTeam from './LoungeTeam'
import '../lounge.css'

// The Wellness Lounge team's own view — Agentis clinicians log in with their
// password and see the day's bookings: name, service, slot, waiver. Separate
// from /admin so the provider never holds the organisers' credentials.
// Unlisted; the URL and password go to Agentis directly.
export const metadata = {
  title: 'Wellness Lounge Team | PepMed 2026',
  robots: { index: false, follow: false, nocache: true },
}

export default function LoungeTeamPage() {
  return <LoungeTeam />
}
