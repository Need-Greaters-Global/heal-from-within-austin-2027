import { priceRange, formatPrice, isEarlyBirdOpen } from '@/lib/tickets'

// Prices and the Early Bird copy are time-dependent — regenerate hourly so the
// static HTML follows the Aug 10 step-up on its own.
export const revalidate = 3600

// Built from the ticket catalog so the quoted entry price follows the Aug 10
// step-up instead of going stale.
export function generateMetadata() {
  const from = formatPrice(priceRange().min)
  const earlyBird = isEarlyBirdOpen() ? ' Early Bird pricing through August 10.' : ''

  return {
    title: 'Register',
    description: `Register for PepMed 2026 — the Regenerative Health World Congress, hosted by the American Academy of Peptide Medicine. September 17–18, 2026, Washington, DC. Registration from ${from}.${earlyBird}`,
    openGraph: {
      title: 'Register | PepMed 2026',
      description: `Secure your spot. Full 2-day access, all sessions, and networking. Registration from ${from}.${earlyBird}`,
    },
  }
}

export default function RegisterLayout({ children }) {
  return children
}
