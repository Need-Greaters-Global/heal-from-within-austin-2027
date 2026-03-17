import Navbar from '@/components/Navbar/Navbar'
import Hero from '@/components/Hero/Hero'
import About from '@/components/About/About'
import ImageBreak from '@/components/ImageBreak/ImageBreak'
import Speakers from '@/components/Speakers/Speakers'
import Program from '@/components/Program/Program'
import Venue from '@/components/Venue/Venue'
import Sponsors from '@/components/Sponsors/Sponsors'
import Registration from '@/components/Registration/Registration'
import Footer from '@/components/Footer/Footer'

export default function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <ImageBreak src="/home/DC_panorama.png" alt="Washington DC Capitol Building at sunset" />
      <Speakers />
      <Program />
      <Venue />
      <Sponsors />
      <Registration />
      <Footer />
    </>
  )
}
