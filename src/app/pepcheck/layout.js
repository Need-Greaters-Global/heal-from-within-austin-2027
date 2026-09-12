import { PEPCHECK_APP_STORE_ID } from '@/lib/pepcheck-links'

export const metadata = {
  title: 'PepCheck',
  description:
    'PepCheck, the AAPM app that grades how trustworthy a peptide source is and how much clinical oversight stands behind it.',
  openGraph: {
    title: 'PepCheck | PepMed 2026',
    description: 'The AAPM app for checking peptide sources. Free on the App Store.',
  },
  // Safari's Smart App Banner: once PepCheck is in the App Store this shows an
  // "Open / View" strip above the page on iPhone, in addition to our badge.
  other: { 'apple-itunes-app': `app-id=${PEPCHECK_APP_STORE_ID}` },
}

export default function PepCheckLayout({ children }) {
  return children
}
