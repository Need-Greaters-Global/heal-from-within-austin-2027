import { Cinzel } from 'next/font/google'
import ComingSoon from '@/components/ComingSoon/ComingSoon'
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

export const metadata = {
  // Absolute, because the root layout still carries the first conference's
  // title template ("%s | PepMed 2026"), which was turning this page's tab into
  // "Heal From Within 2027 | PepMed 2026". The naming rule allows no such
  // construction anywhere. The template goes when that layout is rewritten for
  // Austin; until then every page that states a title opts out of it.
  title: { absolute: 'Heal From Within 2027' },
  description:
    'Heal From Within, the 2027 conference on medical freedom, price transparency and the supply chain. April 19 and 20, 2027, Four Seasons Hotel, Austin, Texas.',
  robots: { index: false, follow: false },
}

export default function ComingSoonPage() {
  return (
    <main className={cinzel.variable}>
      <SmoothScroll />
      <ComingSoon />
      <ScatterGallery />
      <PrintStack />
      <Notify />
    </main>
  )
}
