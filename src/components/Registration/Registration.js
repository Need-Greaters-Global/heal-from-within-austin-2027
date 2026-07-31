'use client'

import './Registration.css'

export default function Registration() {
  return (
    <section className="reg" id="register">
      <div className="reg__inner">

        <div className="reg__content">
          <div className="reg__left">
            <h2 className="reg__title">REGISTER</h2>
          </div>

          <div className="reg__right">
            <div className="reg__info">
              <div className="reg__price-row">
                <span className="reg__price">$150–$1,000</span>
                <span className="reg__price-note">by registration type</span>
              </div>
              <p className="reg__text">
                Early Bird through August 10. Full 2-day access, all sessions and
                workshops, meals included. Limited to 300 attendees.
              </p>
              <a href="/register" className="reg__cta">
                Register Now
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
              <span className="reg__fine">Registration opens Summer 2026</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
