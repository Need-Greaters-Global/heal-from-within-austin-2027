import { Cinzel } from 'next/font/google'
import ComingSoon from '@/components/ComingSoon/ComingSoon'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import { absoluteUrl } from '@/lib/site'
import ScatterGallery from '@/components/Offsite/ScatterGallery'
import PrintStack from '@/components/Offsite/PrintStack'
import Notify from '@/components/Offsite/Notify'
import SmoothScroll from '@/components/Offsite/SmoothScroll'
import './coming-soon.css'

// The poster is the first screen; the two scroll sections carry on underneath
// it. Its own route for now, so the inherited PepMed 2026 home page at / stays
// untouched while the design is being settled. Once it is approved this becomes
// the site root and the old home moves aside.
//
// The pictures and the numbers in the two sections below are still
// placeholders. Real content goes in through
// src/components/Offsite/offsite-data.js; /offsite-demo renders the same two
// components on their own, which is the quicker place to tune their timing
// without scrolling past the poster every time.

// STAND-INS, not the real thing. The display line, the buttons and the
// sign-up heading want Forvm Roman (Coppers and Brasses, Étienne Aubert Bonn),
// which is the face on offforum.com. It is commercial and unlicensed here, so
// these two open-licence faces hold its place while the aesthetic is judged:
//
//   Cinzel  Roman inscriptional capitals, the same ancestry as Forvm. The
//           display lines are set in capitals, so this is the closest
//           legitimate stand-in.
//
// Cormorant Garamond was loaded alongside it as a second option and is gone
// again: nothing ever pointed --ch-display at it, and `next build` could not
// resolve its weights through next/font/google, which failed the build.
//
// Cinzel, and Forvm itself, break the guidelines' one-typeface rule. Nothing
// here ships until Elias and Sara have said yes to a second face.
const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-cinzel',
})

// The share card: the poster, drawn at 1200 x 630.
const OG_IMAGE = {
  url: '/home/og-heal-from-within-2027.jpg',
  width: 1200,
  height: 630,
  alt: 'Heal From Within. April 19 and 20, 2027, Four Seasons Hotel, Austin, Texas.',
}

export const metadata = {
  // Absolute so the root layout's template does not make this
  // "Heal From Within 2027 | Heal From Within 2027".
  title: { absolute: 'Heal From Within 2027' },
  description: `Heal From Within. ${CONFERENCE.statement}. ${CONFERENCE.dateline}, ${CONFERENCE.venue.join(', ')}.`,
  alternates: { canonical: '/coming-soon' },
  // A page's openGraph replaces the root layout's rather than merging into
  // it, so the card image has to be named again here or the share preview
  // comes out with no picture at all.
  openGraph: {
    title: 'Heal From Within 2027',
    description: `${CONFERENCE.statement}. ${CONFERENCE.dateline}, ${CONFERENCE.venue.join(', ')}.`,
    url: '/coming-soon',
    siteName: 'Heal From Within 2027',
    type: 'website',
    locale: 'en_US',
    images: [OG_IMAGE],
  },
  // Inherited from the root layout: noindex until the conference is announced.
}

// What the conference is, in the shape a search engine reads. It costs nothing
// now, while the site is hidden, and is the difference between a plain blue
// link and a dated, located event listing on the day it is not.
//
// Deliberately absent: an organizer, because the conference is kept separate
// from the Academy and the Alliance's name is not the conference's, so naming
// one would be a guess; an offers block, because nothing is on sale; and any
// attendance figure, because nobody has given us the real one.
const EVENT_LD = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'Heal From Within',
  description: CONFERENCE.statement,
  startDate: '2027-04-19',
  endDate: '2027-04-20',
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: {
    '@type': 'Place',
    name: CONFERENCE.venue[0],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Austin',
      addressRegion: 'TX',
      addressCountry: 'US',
    },
  },
  image: [absoluteUrl('/home/og-heal-from-within-2027.jpg')],
  url: absoluteUrl('/coming-soon'),
}

export default function ComingSoonPage() {
  return (
    <main className={cinzel.variable}>
      <script
        type="application/ld+json"
        // The object is ours, built above from CONFERENCE; nothing a visitor
        // can reach gets into it.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(EVENT_LD) }}
      />
      <SmoothScroll />
      <ComingSoon />
      <ScatterGallery />
      <PrintStack />
      <Notify />
    </main>
  )
}
