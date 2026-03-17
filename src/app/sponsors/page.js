'use client'

import Footer from '@/components/Footer/Footer'
import Navbar from '@/components/Navbar/Navbar'
import './sponsors.css'

const TIERS = [
  {
    name: 'Gold',
    price: '$15,000',
    highlight: false,
    benefits: [
      'Panel or session sponsorship',
      'Standard exhibit booth (8×8)',
      'Half-page program advertisement',
      '6 complimentary registrations',
      'Logo on website and event signage',
      'VIP reception access for 2 guests',
      'Social media feature (1 post)',
      'Logo on conference lanyard or badge',
    ],
  },
  {
    name: 'Platinum',
    price: '$25,000',
    highlight: true,
    benefits: [
      'Keynote introduction (Day 1 or Day 2)',
      'Premium exhibit booth (10×10)',
      'Full-page program advertisement',
      '10 complimentary registrations',
      'Logo on all printed and digital materials',
      'VIP reception access for 4 guests',
      'Dedicated email blast to all registrants',
      'Social media feature (3 posts)',
      'Priority logo placement on website',
      'On-stage acknowledgment at opening and closing',
    ],
  },
  {
    name: 'Silver',
    price: '$7,500',
    highlight: false,
    benefits: [
      'Session sponsorship',
      'Tabletop exhibit display',
      'Quarter-page program advertisement',
      '3 complimentary registrations',
      'Logo on website',
      'Logo on event signage',
    ],
  },
]

const AUDIENCE = [
  { segment: 'Physicians (MDs/DOs)', percentage: '30–40%', detail: 'Functional, regenerative, endocrinology, sports, anti-aging' },
  { segment: 'Pharmacists', percentage: '15–20%', detail: 'Compounding and clinical pharmacists' },
  { segment: 'Manufacturers', percentage: '10–15%', detail: 'Peptide manufacturers, compounding facilities' },
  { segment: 'Researchers', percentage: '10–15%', detail: 'University researchers, clinical trial investigators' },
  { segment: 'Legislators / Policy', percentage: '5–10%', detail: 'Congressional staff, FDA, regulatory affairs' },
  { segment: 'Industry / Other', percentage: '10–15%', detail: 'Biotech, medical devices, consultants' },
]

export default function SponsorsPage() {
  return (
    <>
      <Navbar dark={false} />
      <div className="sp-hero">
        <div className="sp-hero__inner">
          <h1 className="sp-hero__title">SPONSORSHIP</h1>
          <p className="sp-hero__subtitle">
            Put your brand at the center of peptide medicine.
            300+ physicians, pharmacists, researchers, and legislators — one event.
          </p>
        </div>
      </div>

      <section className="sp-tiers">
        <div className="sp-tiers__inner">
          <div className="sp-tiers__grid">
            {TIERS.map(({ name, price, highlight, benefits }, i) => (
              <div key={i} className={`sp-tier ${highlight ? 'sp-tier--highlight' : ''}`}>
                <div className="sp-tier__head">
                  <span className="sp-tier__name">{name}</span>
                  <span className="sp-tier__price">{price}</span>
                </div>
                <ul className="sp-tier__list">
                  {benefits.map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
                <a href="mailto:sponsors@pepmed.org" className="sp-tier__cta">
                  Inquire
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sp-audience">
        <div className="sp-audience__inner">
          <div className="sp-audience__header">
            <span className="sp-audience__label">Who You'll Reach</span>
            <h2 className="sp-audience__title">AUDIENCE</h2>
          </div>
          <div className="sp-audience__grid">
            {AUDIENCE.map(({ segment, percentage, detail }, i) => (
              <div key={i} className="sp-audience__card">
                <span className="sp-audience__pct">{percentage}</span>
                <h3 className="sp-audience__segment">{segment}</h3>
                <p className="sp-audience__detail">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sp-contact">
        <div className="sp-contact__inner">
          <h2 className="sp-contact__title">READY TO PARTNER?</h2>
          <p className="sp-contact__text">
            Custom packages available. Let's build something that works for your brand.
          </p>
          <a href="mailto:sponsors@pepmed.org" className="sp-contact__cta">
            sponsors@pepmed.org
          </a>
        </div>
      </section>

      <Footer />
    </>
  )
}
