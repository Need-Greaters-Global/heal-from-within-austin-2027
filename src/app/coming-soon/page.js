import ComingSoon from '@/components/ComingSoon/ComingSoon'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import { absoluteUrl } from '@/lib/site'
import { isRegistrationOpen } from '@/lib/registration-switch'
import Sister from '@/components/Offsite/Sister'
import Film from '@/components/Offsite/Film'
import PrintStack from '@/components/Offsite/PrintStack'
import Venue from '@/components/Offsite/Venue'
import Speakers from '@/components/Offsite/Speakers'
import Notify from '@/components/Offsite/Notify'
import SmoothScroll from '@/components/Offsite/SmoothScroll'
import './coming-soon.css'

// The poster is the first screen; the two scroll sections carry on underneath
// it. Its own route for now, so the inherited PepMed 2026 home page at / stays
// untouched while the design is being settled. Once it is approved this becomes
// the site root and the old home moves aside.
//
// The photo field that used to sit under the poster came off on 2026-12-28
// (Sara found it too much at once) and a film took its place: see
// src/components/Offsite/film-data.js. The field itself is still in the
// repository and still renders on /offsite-demo.

// ONE TYPEFACE. The display line, the buttons and the sign-up heading are set
// in the brand sans, the same face as everything else on the page.
//
// This page was built against offforum.com, whose display face is Forvm Roman
// (Coppers and Brasses, Etienne Aubert Bonn). Forvm is commercial and
// unlicensed here, so Cinzel stood in for it: Roman inscriptional capitals,
// the same ancestry, an open licence. Sara saw it on 2026-12-16 and did not
// like it, and she was right to. The logo is a sans with flat, geometric
// capitals; a chiselled Roman serif underneath it is a second voice with no
// relation to the first, and the eye reads the mismatch before it reads the
// words. The brand guidelines allow one typeface for exactly this reason.
//
// So the second face is gone rather than swapped: no Forvm question for Elias,
// one less webfont on the page, and the poster upgrades by itself the day the
// Messina Sans licence is bought. The weights and the tracking of the display
// lines were reset for a sans at the same time; a serif needed neither.

// The share card: the poster, drawn at 1200 x 630.
const OG_IMAGE = {
  url: '/home/og-heal-from-within-2027.jpg',
  width: 1200,
  height: 630,
  alt: 'Heal From Within. April 19 and 20, 2027, Four Seasons Hotel, Austin, Texas.',
}

// The registration switch and the speakers are read from the database. A change
// in /admin refreshes the page at once; this is the net under that.
export const revalidate = 300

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
// attendance figure, because the one Sara gave is the first conference's
// headcount and this listing is about the second.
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

export default async function ComingSoonPage() {
  const registrationOpen = await isRegistrationOpen()

  return (
    <main>
      <script
        type="application/ld+json"
        // The object is ours, built above from CONFERENCE; nothing a visitor
        // can reach gets into it.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(EVENT_LD) }}
      />
      <SmoothScroll />
      <ComingSoon registrationOpen={registrationOpen} />
      <Sister />
      <Film />
      <PrintStack />
      <Venue />
      <Speakers />
      <Notify registrationOpen={registrationOpen} />
    </main>
  )
}
