'use client'

import './Sponsors.css'

export default function Sponsors() {
  return (
    <section className="sponsors" id="sponsors">
      <div className="sponsors__inner">

        <div className="sponsors__content">
          <div className="sponsors__left">
            <h2 className="sponsors__title">PARTNERS</h2>
          </div>

          <div className="sponsors__right">
            <p className="sponsors__text">
              Put your brand in front of 300+ physicians, pharmacists,
              researchers, and legislators shaping the future of peptide medicine.
            </p>

            <div className="sponsors__tiers-preview">
              <div className="sponsors__tier-chip">Presenting</div>
              <div className="sponsors__tier-chip">Platinum</div>
              <div className="sponsors__tier-chip">Gold</div>
            </div>

            <a href="/sponsors" className="sponsors__cta">
              View Sponsorship Packages
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </a>
          </div>
        </div>

      </div>
    </section>
  )
}
