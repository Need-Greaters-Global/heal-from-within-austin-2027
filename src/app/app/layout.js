import { APP_STORE_ID } from '@/lib/app-links'

export const metadata = {
  title: 'Get the App',
  description:
    'Download the AAPM Congress 2026 companion app: agenda, speakers, announcements, your QR ticket and Wellness Lounge booking.',
  openGraph: {
    title: 'Get the App | PepMed 2026',
    description: 'The AAPM Congress 2026 companion app for iPhone and Android.',
  },
  // Safari's Smart App Banner: once the app is in the App Store this shows an
  // "Open / View" strip above the page on iPhone, in addition to our badges.
  other: { 'apple-itunes-app': `app-id=${APP_STORE_ID}` },
}

export default function AppLayout({ children }) {
  return children
}
