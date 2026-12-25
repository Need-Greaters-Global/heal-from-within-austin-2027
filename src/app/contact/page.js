import Contact from '@/components/Contact/Contact'
import { isRegistrationOpen } from '@/lib/registration-switch'
import { CONFERENCE } from '@/components/ComingSoon/conference'

// The contact page for Heal From Within, Austin 2027. It replaces the first
// conference's page, which carried PepMed's name, its Washington dates and a
// mailbox at pepmed.org, and which was built out of that site's Navbar and
// Footer. Nothing of that is reused: the page is the poster's language.
//
// Set in the brand sans throughout, like the poster. See
// src/app/coming-soon/coming-soon.css for why there is no second typeface.

const DESCRIPTION = `Write to the organizers of Heal From Within, ${CONFERENCE.dateline}, ${CONFERENCE.venue.join(', ')}.`

export const metadata = {
  // The root layout's template makes this "Contact | Heal From Within 2027".
  title: 'Contact',
  description: DESCRIPTION,
  alternates: { canonical: '/contact' },
  // Repeated rather than inherited: a page's openGraph replaces the root
  // layout's whole object, image included.
  openGraph: {
    title: 'Contact',
    description: DESCRIPTION,
    url: '/contact',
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

// See the same line in src/app/coming-soon/page.js.
export const revalidate = 300

export default async function ContactPage() {
  return (
    <main>
      <Contact registrationOpen={await isRegistrationOpen()} />
    </main>
  )
}
