'use client'

import { useState, useEffect } from 'react'
import './Navbar.css'

const NAV_LINKS = [
  { label: 'Program', href: '/#program' },
  { label: 'Speakers', href: '/#speakers' },
  { label: 'Venue', href: '/#venue' },
  { label: 'Sponsors', href: '/sponsors' },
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

  // White logo over the dark hero; dark logo on light/scrolled backgrounds
  const logoSrc = scrolled || !dark
    ? '/images/Logo/pepmed-horizontal-color.png'
    : '/images/Logo/pepmed-horizontal-white.png'

  return (
    <header className={className}>
      <div className="nav__inner">
        <a href="/" className="nav__brand">
          <img src={logoSrc} alt="PepMed 2026" className="nav__logo" />
          <span className="nav__brand-detail">
            Congress 2026<br />
            Washington, DC
          </span>
        </a>

        <nav className="nav__links">
          {NAV_LINKS.map(({ label, href }) => (
            <a key={href} href={href} className="nav__link">{label}</a>
          ))}
        </nav>

        <a href="/register" className="nav__cta">Get Tickets</a>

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
        <a href="/register" className="nav__mobile-cta" onClick={() => setMobileOpen(false)}>
          Get Tickets
        </a>
      </div>
    </header>
  )
}
