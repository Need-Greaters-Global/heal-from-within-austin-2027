'use client'

import { useState, useRef, useEffect } from 'react'
import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import './register.css'

const ROLES = [
  { value: 'physician', label: 'Physician (MD/DO)' },
  { value: 'pharmacist', label: 'Pharmacist' },
  { value: 'researcher', label: 'Researcher' },
  { value: 'manufacturer', label: 'Manufacturer' },
  { value: 'policy', label: 'Policy / Legislative' },
  { value: 'student', label: 'Student / Resident' },
  { value: 'other', label: 'Other' },
]

const INCLUDES = [
  'Full 2-day conference access (September 18–19)',
  'All keynotes, panels, and sessions',
  'Workshop participation (6 workshops across 2 days)',
  'Up to 13 CME credits',
  'Lunch and refreshments both days',
  'Conference materials, badge, and program',
  'Full access to exhibit hall',
  'Post-event session recordings',
  'Networking reception access',
]

export default function RegisterPage() {
  const [role, setRole] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <>
      <Navbar dark={false} />
      <div className="rp-hero">
        <div className="rp-hero__inner">
          <span className="rp-hero__label">September 18–19, 2026 &middot; Washington, DC</span>
          <h1 className="rp-hero__title">REGISTER</h1>
        </div>
      </div>

      <section className="rp-main">
        <div className="rp-main__inner">

          <div className="rp-main__content">
            <div className="rp-main__left">
              <div className="rp-main__pricing">
                <span className="rp-main__label">General Admission</span>
                <div className="rp-main__price-row">
                  <span className="rp-main__price">$499</span>
                  <span className="rp-main__per">per attendee</span>
                </div>
              </div>

              <div className="rp-main__includes">
                <span className="rp-main__label">What's Included</span>
                <ul className="rp-main__list">
                  {INCLUDES.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="rp-main__note">
                <span className="rp-main__label">Important</span>
                <p className="rp-main__note-text">
                  Limited to 300 attendees. Registration is non-refundable but transferable.
                  Group discounts available for 5+ registrations — contact us at
                  <a href="mailto:conference@pepmed.org"> conference@pepmed.org</a>.
                </p>
              </div>
            </div>

            <div className="rp-main__right">
              <div className="rp-main__form-card">
                <h2 className="rp-main__form-title">Secure Your Spot</h2>

                <form className="rp-form" onSubmit={(e) => e.preventDefault()}>
                  <div className="rp-form__row">
                    <div className="rp-form__field">
                      <label className="rp-form__label">First Name</label>
                      <input type="text" className="rp-form__input" placeholder="John" />
                    </div>
                    <div className="rp-form__field">
                      <label className="rp-form__label">Last Name</label>
                      <input type="text" className="rp-form__input" placeholder="Smith" />
                    </div>
                  </div>

                  <div className="rp-form__field">
                    <label className="rp-form__label">Email</label>
                    <input type="email" className="rp-form__input" placeholder="john@example.com" />
                  </div>

                  <div className="rp-form__field">
                    <label className="rp-form__label">Organization</label>
                    <input type="text" className="rp-form__input" placeholder="Hospital, practice, or company" />
                  </div>

                  <div className="rp-form__field" ref={dropdownRef}>
                    <label className="rp-form__label">Role</label>
                    <div className="rp-dropdown">
                      <button
                        type="button"
                        className={`rp-dropdown__trigger ${role ? 'rp-dropdown__trigger--selected' : ''}`}
                        onClick={() => setDropdownOpen((prev) => !prev)}
                      >
                        <span>{role ? ROLES.find(r => r.value === role)?.label : 'Select your role'}</span>
                        <svg className={`rp-dropdown__chevron ${dropdownOpen ? 'rp-dropdown__chevron--open' : ''}`} width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M4 5.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                      {dropdownOpen && (
                        <div className="rp-dropdown__menu">
                          {ROLES.map(({ value, label }) => (
                            <button
                              key={value}
                              type="button"
                              className={`rp-dropdown__option ${role === value ? 'rp-dropdown__option--active' : ''}`}
                              onClick={() => { setRole(value); setDropdownOpen(false) }}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="rp-form__total">
                    <span className="rp-form__total-label">Total</span>
                    <span className="rp-form__total-price">$499.00</span>
                  </div>

                  <button type="submit" className="rp-form__submit">
                    Proceed to Payment
                  </button>

                  <p className="rp-form__fine">
                    Registration opens Summer 2026. You'll be notified when payment is live.
                  </p>
                </form>
              </div>
            </div>
          </div>

        </div>
      </section>

      <Footer />
    </>
  )
}
