import './globals.css'
import CookieConsent from '@/components/CookieConsent/CookieConsent'

export const metadata = {
  title: {
    default: 'AAPM Congress 2026 | Washington, DC',
    template: '%s | AAPM Congress 2026',
  },
  description: 'First Annual Congress of the American Academy of Peptide Medicine — Advancing the Science, Policy, and Practice of Peptide Therapeutics. September 17–18, 2026, Washington, DC.',
  keywords: ['peptide medicine', 'AAPM', 'medical conference', 'Washington DC', 'peptide therapeutics', 'congress 2026'],
  authors: [{ name: 'American Academy of Peptide Medicine' }],
  openGraph: {
    title: 'AAPM Congress 2026 | Washington, DC',
    description: 'First Annual Congress of the American Academy of Peptide Medicine. 2 days, 20+ sessions. September 17–18, 2026.',
    type: 'website',
    locale: 'en_US',
    siteName: 'AAPM Congress 2026',
    images: [
      {
        url: '/home/DC_panorama.png',
        width: 1200,
        height: 630,
        alt: 'AAPM Congress 2026 — Washington, DC',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AAPM Congress 2026 | Washington, DC',
    description: 'First Annual Congress of the American Academy of Peptide Medicine. September 17–18, 2026.',
    images: ['/home/DC_panorama.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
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
        <link
          rel="preload"
          href="/home/hero_bg_compressed.mp4"
          as="video"
          type="video/mp4"
        />
      </head>
      <body>
        {children}
        <CookieConsent />
      </body>
    </html>
  )
}
