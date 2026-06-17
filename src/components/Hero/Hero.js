'use client'

import './Hero.css'

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero__bg">
        <video
          className="hero__video"
          autoPlay
          muted
          loop
          playsInline
          poster="/home/hero_poster.jpg"
        >
          <source src="/home/hero_montage.mp4" type="video/mp4" />
        </video>
        <div className="hero__overlay" />
        <div className="hero__fade" />
      </div>

      <div className="hero__inner">

        <div className="hero__headline">
          <h1 className="hero__title">
            <span className="hero__title-line">FIRST ANNUAL</span>

            <div className="hero__meta-row">
              <span className="hero__meta-item">PEPTIDE MEDICINE</span>
              <span className="hero__meta-item">WASHINGTON, DC</span>
              <span className="hero__meta-item">SEPT 17–18</span>
              <span className="hero__meta-item">2026</span>
            </div>

            <span className="hero__title-line hero__title-line--accent">PepMed 2026</span>
            <span className="hero__title-sub">Regenerative Health World Congress</span>
          </h1>
        </div>

        <div className="hero__bottom">
          <p className="hero__description">
            Advancing the Science, Policy, and Practice
            of Peptide Therapeutics — where physicians,
            researchers, and legislators converge.
          </p>
          <a href="#register" className="hero__cta">
            GET TICKETS
            <svg className="hero__cta-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        </div>

      </div>
    </section>
  )
}
