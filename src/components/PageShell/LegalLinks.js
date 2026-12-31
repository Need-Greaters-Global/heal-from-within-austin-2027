import CookieButton from '@/components/CookieConsent/CookieButton'

// Privacy and Terms, for the foot of every page. The class names come from the
// caller because the foot of the poster page and the foot of the plain pages
// are set differently.
export default function LegalLinks({ className, linkClassName }) {
  return (
    <nav className={className} aria-label="Legal">
      <a className={linkClassName} href="/privacy">
        Privacy
      </a>
      <a className={linkClassName} href="/terms">
        Terms
      </a>
      <CookieButton className={linkClassName} />
    </nav>
  )
}
