import { redirect } from 'next/navigation'
import RegisterPage from '@/components/Register/RegisterPage'
import { CONFERENCE } from '@/components/ComingSoon/conference'
import { isRegistrationOpen } from '@/lib/registration-switch'
import { ticketsOnSale } from '@/lib/tickets'

const DESCRIPTION = `Register for Heal From Within, ${CONFERENCE.dateline}, ${CONFERENCE.venue.join(', ')}.`

export const metadata = {
  title: 'Register',
  description: DESCRIPTION,
  alternates: { canonical: '/register' },
  openGraph: {
    title: 'Register',
    description: DESCRIPTION,
    url: '/register',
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
}

// Drawn on every visit: the switch and the early prices both change with time.
export const dynamic = 'force-dynamic'

export default async function Page() {
  if (!(await isRegistrationOpen())) redirect('/coming-soon#notify')

  return (
    <main>
      <RegisterPage
        tickets={ticketsOnSale()}
        publishableKey={process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY}
      />
    </main>
  )
}
