import ScatterGallery from '@/components/Offsite/ScatterGallery'
import PrintStack from '@/components/Offsite/PrintStack'
import SmoothScroll from '@/components/Offsite/SmoothScroll'
import './offsite-demo.css'

// A working model of the two scroll sections, on placeholder pictures.
//
// It is here to settle the mechanic and the timing, not the content: every
// picture is a generated grey card, and the numbers are invented. Real
// photography goes in through src/components/Offsite/offsite-data.js, one
// file, when there is any that can be used. See PROJECT.md on why the 2026
// photographs mostly cannot.
//
// Not linked from anywhere and not indexed.

export const metadata = {
  title: 'Scroll sections, working model',
  robots: { index: false, follow: false },
}

export default function OffsiteDemoPage() {
  return (
    <main className="od">
      <SmoothScroll />

      <header className="od__intro">
        <p className="od__label">Working model</p>
        <h1 className="od__title">Two scroll sections</h1>
        <p className="od__note">
          Placeholder pictures and invented numbers. Scroll on. The first section pins while the
          field assembles itself, then you can drag it and open any picture. The second slides up
          over the first and stacks prints, one line at a time.
        </p>
      </header>

      <ScatterGallery />
      <PrintStack />

      <footer className="od__outro">
        <p>End of the model.</p>
      </footer>
    </main>
  )
}
