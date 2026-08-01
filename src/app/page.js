import Navbar from '@/components/Navbar/Navbar'
import Hero from '@/components/Hero/Hero'
import ScrollReveal from '@/components/ScrollReveal/ScrollReveal'
import About from '@/components/About/About'
import ImageBreak from '@/components/ImageBreak/ImageBreak'
import Speakers from '@/components/Speakers/Speakers'
import Program from '@/components/Program/Program'
import Venue from '@/components/Venue/Venue'
import Sponsors from '@/components/Sponsors/Sponsors'
import Registration from '@/components/Registration/Registration'
import Footer from '@/components/Footer/Footer'

// The registration block prints live prices, so the prerendered HTML must not
// outlive the Aug 10 step-up. Hourly ISR fixes it without a manual redeploy.
export const revalidate = 3600

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <ScrollReveal>
        <About />
      </ScrollReveal>
      <ImageBreak src="/home/DC_panorama.png" alt="Washington DC Capitol Building at sunset" />
      <ScrollReveal>
        <Speakers />
      </ScrollReveal>
      <ScrollReveal>
        <Program />
      </ScrollReveal>
      <ScrollReveal>
        <Venue />
      </ScrollReveal>
      <ScrollReveal>
        <Sponsors />
      </ScrollReveal>
      <ScrollReveal>
        <Registration />
      </ScrollReveal>
      <Footer />
    </>
  )
}
