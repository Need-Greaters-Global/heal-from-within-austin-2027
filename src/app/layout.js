import '@/styles/hfw-brand.css'
import './globals.css'
import CookieConsent from '@/components/CookieConsent/CookieConsent'
import GoogleAnalytics from '@/components/Analytics/GoogleAnalytics'
import LinkedInInsight from '@/components/Analytics/LinkedInInsight'
import { SITE_URL } from '@/lib/site'

// Carries the same claim as CONFERENCE.statement and is written out rather
// than imported, because this is the site-wide description and the poster's
// line is the poster's. They are meant to agree: change one and read the
// other.
const DESCRIPTION =
  'Heal From Within. Two days on peptides and stem cells: medical freedom, ' +
  'price transparency and the supply chain. April 19 and 20, 2027, ' +
  'Four Seasons Hotel, Austin, Texas.'

export const metadata = {
  // Resolves the relative Open Graph and Twitter image paths below, and any
  // canonical URL, against the real domain instead of localhost.
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Heal From Within 2027',
    template: '%s | Heal From Within 2027',
  },
  description: DESCRIPTION,
  keywords: [
    'Heal From Within',
    'Heal From Within 2027',
    'peptide conference',
    'stem cell conference',
    'regenerative medicine',
    'medical freedom conference',
    'price transparency',
    'peptide supply chain',
    'key starting material',
    'domestic manufacturing',
    'outsourcing facility',
    '503B',
    'Austin conference 2027',
    'Four Seasons Austin',
  ],
  authors: [{ name: 'Heal From Within' }],
  applicationName: 'Heal From Within 2027',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Heal From Within 2027',
    description: DESCRIPTION,
    type: 'website',
    locale: 'en_US',
    siteName: 'Heal From Within 2027',
    url: '/',
    images: [
      {
        url: '/home/og-heal-from-within-2027.jpg',
        width: 1200,
        height: 630,
        alt: 'Heal From Within. April 19 and 20, 2027, Four Seasons Hotel, Austin, Texas.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Heal From Within 2027',
    description: DESCRIPTION,
    images: ['/home/og-heal-from-within-2027.jpg'],
  },
  // The site is not announced. robots.js says the same thing to crawlers at
  // the door; this says it again per page, which is the half a crawler that
  // ignores robots.txt still honours. Both flip together on announcement.
  robots: { index: false, follow: false },
  // Search Console's HTML-tag verification method. Set
  // NEXT_PUBLIC_GSC_VERIFICATION to the token from the meta tag Google offers
  // and it renders itself; leave it unset and nothing is emitted. Only needed
  // if the Google Analytics verification method is not used, which is usually
  // the easier route now that the GA4 tag is on the site.
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } }
    : {}),
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <CookieConsent />
        <GoogleAnalytics />
        <LinkedInInsight />
      </body>
    </html>
  )
}
