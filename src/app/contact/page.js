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

export const metadata = {
  // Absolute, because the root layout still carries the first conference's
  // title template ("%s | PepMed 2026"). Until that layout is rewritten for
  // Austin, every page that states its own title has to opt out of it: the
  // naming rule allows no "Heal From Within ... PepMed" construction anywhere.
  title: { absolute: 'Contact | Heal From Within 2027' },
  description: `Write to the organizers of Heal From Within, ${CONFERENCE.dateline}, ${CONFERENCE.venue.join(', ')}.`,
  // The site is not announced yet, and this page states nothing a search
  // result should carry while the front page is still a coming-soon poster.
  robots: { index: false, follow: false },
}

export default function ContactPage() {
  return (
    <main className={cinzel.variable}>
      <Contact />
    </main>
  )
}
