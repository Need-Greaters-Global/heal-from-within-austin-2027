import ComingSoon from '@/components/ComingSoon/ComingSoon'
import Sister from '@/components/Offsite/Sister'
import Reel from '@/components/Offsite/Reel'
import PrintStack from '@/components/Offsite/PrintStack'
import Venue from '@/components/Offsite/Venue'
import Notify from '@/components/Offsite/Notify'
import SmoothScroll from '@/components/Offsite/SmoothScroll'
import { isRegistrationOpen } from '@/lib/registration-switch'
import '../../coming-soon/coming-soon.css'

// /coming-soon with option B in place of the film section. See options-data.js.
export const revalidate = 300

export const metadata = {
  title: 'Option B',
  robots: { index: false, follow: false },
  alternates: { canonical: '/coming-soon' },
}

export default async function OptionBPage() {
  const registrationOpen = await isRegistrationOpen()

  return (
    <main>
      <SmoothScroll />
      <ComingSoon registrationOpen={registrationOpen} />
      <Sister />
      <Reel />
      <PrintStack />
      <Venue />
      <Notify registrationOpen={registrationOpen} />
    </main>
  )
}
