import Sponsorship from '@/components/Sponsorship/Sponsorship'
import { SPONSORSHIP } from '@/components/Sponsorship/sponsorship-data'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import '../contact/contact.css'

// Its own address rather than /sponsors: that route still holds the first
// conference's prospectus, prices included, and stays redirected away.

const DESCRIPTION = `Exhibit at or sponsor Heal From Within, ${CONFERENCE.dateline}, ${CONFERENCE.venue.join(', ')}.`

export const metadata = {
  title: SPONSORSHIP.navLabel,
  description: DESCRIPTION,
  alternates: { canonical: '/sponsorship' },
  // Repeated rather than inherited: a page's openGraph replaces the root
  // layout's whole object, image included.
  openGraph: {
    title: SPONSORSHIP.navLabel,
    description: DESCRIPTION,
    url: '/sponsorship',
    siteName: 'Heal From Within 2027',
    type: 'website',
    locale: 'en_US',
    images: [
      {
        url: '/home/og-heal-from-within-2027.jpg',
        width: 1200,
        height: 630,
        alt: 'Heal From Within. April 19 and 20, 2027, Four Seasons Hotel, Austin, Texas.',
      },
    ],
  },
  // Inherited from the root layout: noindex until the conference is announced.
}

export default function SponsorshipPage() {
  return (
    <main>
      <Sponsorship />
    </main>
  )
}
