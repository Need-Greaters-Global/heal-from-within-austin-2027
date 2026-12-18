import './Footer.css'

const NAV_COLS = [
  {
    title: 'Event',
    links: [
      { label: 'Program', href: '#program' },
      { label: 'Speakers', href: '#speakers' },
      { label: 'Venue', href: '#venue' },
    ],
  },
  {
    title: 'Stay in Touch',
    links: [
      { label: 'Get Notified', href: '/#notify' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Organization',
    links: [
      { label: 'PepMed.org', href: 'https://pepmed.org' },
      { label: '503bs.org', href: 'https://503bs.org' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">

        <div className="footer__top">
          <div className="footer__brand">
            <img src="/brand/logo/png/hfw-austin-2027-event-reversed.png" alt="Heal From Within 2027" className="footer__logo" loading="lazy" />
            <p className="footer__brand-full">
              American Academy of Peptide Medicine
            </p>
            <p className="footer__brand-tagline">
              Advancing the Science, Policy, and Practice of Peptide Therapeutics
            </p>
          </div>

          <div className="footer__columns">
            {NAV_COLS.map(({ title, links }) => (
              <div key={title} className="footer__col">
                <span className="footer__col-title">{title}</span>
                <nav className="footer__col-links">
                  {links.map(({ label, href }) => (
                    <a key={href} href={href} className="footer__col-link">{label}</a>
                  ))}
                </nav>
              </div>
            ))}

            <div className="footer__col">
              <span className="footer__col-title">Contact</span>
              <div className="footer__col-links">
                <a href="/contact" className="footer__col-link">Write to the organizers</a>
              </div>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <span className="footer__copy">
            &copy; 2026 American Academy of Peptide Medicine
          </span>
          <div className="footer__legal">
            <a href="/terms" className="footer__legal-link">Terms of Service</a>
            <a href="/privacy" className="footer__legal-link">Privacy Policy</a>
          </div>
          <span className="footer__date">
            April 19 and 20, 2027 &middot; Austin, Texas
          </span>
        </div>

      </div>
    </footer>
  )
}
