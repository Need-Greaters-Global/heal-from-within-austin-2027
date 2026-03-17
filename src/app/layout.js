import './globals.css'
import CookieConsent from '@/components/CookieConsent/CookieConsent'

export const metadata = {
  title: 'AAPM Congress 2026 | Washington, DC',
  description: 'First Annual Congress of the American Academy of Peptide Medicine — Advancing the Science, Policy, and Practice of Peptide Therapeutics. September 18-19, 2026, Washington, DC.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <CookieConsent />
      </body>
    </html>
  )
}
