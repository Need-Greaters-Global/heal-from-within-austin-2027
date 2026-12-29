import ComingSoon from '@/components/ComingSoon/ComingSoon'
import Sister from '@/components/Offsite/Sister'
import InlineFilm from '@/components/Offsite/InlineFilm'
import PrintStack from '@/components/Offsite/PrintStack'
import Venue from '@/components/Offsite/Venue'
import Notify from '@/components/Offsite/Notify'
import SmoothScroll from '@/components/Offsite/SmoothScroll'
import { isRegistrationOpen } from '@/lib/registration-switch'
import '../../coming-soon/coming-soon.css'

// /coming-soon with option C in place of the film section. See options-data.js.
export const revalidate = 300

export const metadata = {
  title: 'Option C',
  robots: { index: false, follow: false },
  alternates: { canonical: '/coming-soon' },
}

export default async function OptionCPage() {
  const registrationOpen = await isRegistrationOpen()

  return (
    <main>
      <SmoothScroll />
      <ComingSoon registrationOpen={registrationOpen} />
      <Sister />
      <InlineFilm registrationOpen={registrationOpen} />
      <PrintStack />
      <Venue />
      <Notify registrationOpen={registrationOpen} />
    </main>
  )
}
