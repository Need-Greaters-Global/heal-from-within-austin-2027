'use client'

import { useState, useEffect } from 'react'
import './Navbar.css'

const NAV_LINKS = [
  { label: 'Program', href: '/#program' },
  { label: 'Speakers', href: '/#speakers' },
  { label: 'Venue', href: '/#venue' },
  // Shop removed Sep 2026: the pop-up shop was pickup-only at the congress,
  // and /store now redirects home (next.config.mjs).
  { label: 'Contact', href: '/contact' },
]

export default function Navbar({ dark = true }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const className = [
    'nav',
    scrolled ? 'nav--scrolled' : '',
    !dark ? 'nav--light' : '',
  ].filter(Boolean).join(' ')

  // Over the dark hero (top): full white wordmark.
  // Solid navbar (scrolled, or light pages): compact full-color icon.
  const compact = scrolled || !dark
  const logoSrc = compact
    ? '/images/Logo/pepmed-favicon-color.png'
    : '/images/Logo/pepmed-horizontal-white.png'

  return (
    <header className={className}>
      <div className="nav__inner">
        <a href="/" className="nav__brand">
          <img src={logoSrc} alt="PepMed 2026" className={`nav__logo${compact ? ' nav__logo--icon' : ''}`} />
        </a>

        <nav className="nav__links">
          {NAV_LINKS.map(({ label, href }) => (
            <a key={href} href={href} className="nav__link">{label}</a>
          ))}
        </nav>

        <a href="/#notify" className="nav__cta">Get Notified</a>

        <button
          className={`nav__hamburger ${mobileOpen ? 'nav__hamburger--open' : ''}`}
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          <span /><span /><span />
        </button>
      </div>

      <div className={`nav__mobile ${mobileOpen ? 'nav__mobile--open' : ''}`}>
        {NAV_LINKS.map(({ label, href }) => (
          <a key={href} href={href} className="nav__mobile-link" onClick={() => setMobileOpen(false)}>
            {label}
          </a>
        ))}
        <a href="/#notify" className="nav__mobile-cta" onClick={() => setMobileOpen(false)}>
          Get Notified
        </a>
      </div>
    </header>
  )
}
