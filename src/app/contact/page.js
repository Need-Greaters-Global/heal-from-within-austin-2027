import { Cinzel } from 'next/font/google'
import Contact from '@/components/Contact/Contact'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import './contact.css'

// The contact page for Heal From Within, Austin 2027. It replaces the first
// conference's page, which carried PepMed's name, its Washington dates and a
// mailbox at pepmed.org, and which was built out of that site's Navbar and
// Footer. Nothing of that is reused: the page is the poster's language.
//
// Same stand-in display face as the poster, and the same caveat. Forvm Roman
// is the face on offforum.com, is commercial, and is not licensed here; Cinzel
// holds its place while the aesthetic is judged. Nothing ships until Elias and
// Sara have said yes to a second typeface.
const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-cinzel',
})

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

export default function ContactPage() {
  return (
    <main className={cinzel.variable}>
      <Contact />
    </main>
  )
}
