import './globals.css'
import CookieConsent from '@/components/CookieConsent/CookieConsent'

export const metadata = {
  title: {
    default: 'PepMed 2026 | Regenerative Health World Congress',
    template: '%s | PepMed 2026',
  },
  description: 'PepMed 2026 — the Regenerative Health World Congress, hosted by the American Academy of Peptide Medicine. Advancing the Science, Policy, and Practice of Peptide Therapeutics. September 17–18, 2026, Washington, DC.',
  keywords: ['PepMed', 'PepMed 2026', 'Regenerative Health World Congress', 'regenerative health', 'peptide medicine', 'AAPM', 'medical conference', 'Washington DC', 'peptide therapeutics', 'congress 2026'],
  authors: [{ name: 'American Academy of Peptide Medicine' }],
  openGraph: {
    title: 'PepMed 2026 | Regenerative Health World Congress',
    description: 'PepMed 2026 — the Regenerative Health World Congress, hosted by the American Academy of Peptide Medicine. 2 days, 20+ sessions. September 17–18, 2026.',
    type: 'website',
    locale: 'en_US',
    siteName: 'PepMed 2026',
    images: [
      {
        url: '/home/DC_panorama.png',
        width: 1200,
        height: 630,
        alt: 'PepMed 2026 — Regenerative Health World Congress, Washington, DC',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PepMed 2026 | Regenerative Health World Congress',
    description: 'PepMed 2026 — the Regenerative Health World Congress. September 17–18, 2026, Washington, DC.',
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
