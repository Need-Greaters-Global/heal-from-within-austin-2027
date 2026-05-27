'use client'

import './Speakers.css'

// Draft lineup — source: DRAFT -- AAPM_2026_Conference_v7.xlsx. Subject to confirmation.
const SPEAKERS = [
  {
    name: 'Dr. Pradeep Albert, MD',
    role: 'Medical Advisory Board',
    org: 'AAPM',
    tag: 'Keynote',
    initials: 'PA',
  },
  {
    name: 'Lee Rosebush',
    role: 'Government Advisory Board',
    org: 'AAPM',
    tag: 'Policy',
    initials: 'LR',
  },
  {
    name: 'Dr. Ricardo Rosselló, Ph.D.',
    role: 'Fmr. Governor of PR · U.S. Congressional Delegate · CVO',
    org: 'RMI Health',
    tag: 'Policy & Science',
    initials: 'RR',
  },
  {
    name: 'Governor Phil Bryant',
    role: 'Fmr. Governor of MS · Senior Advisor',
    org: 'America First Policy Institute',
    tag: 'Policy',
    initials: 'PB',
  },
  {
    name: 'Chuck Meeker, Ph.D., Esq.',
    role: 'Founder · Attorney & Scientist',
    org: 'Hyagen Medical',
    tag: 'Legal',
    initials: 'CM',
  },
  {
    name: 'Brigham Buhler',
    role: 'Founder & CEO',
    org: 'Ways2Well / ReviveRx',
    tag: 'Practice',
    initials: 'BB',
  },
  {
    name: 'Dr. Mark Hyman, MD',
    role: 'Co-Founder & CMO',
    org: 'Function Health',
    tag: 'Digital Health',
    initials: 'MH',
  },
  {
    name: 'Gary Brecka',
    role: 'Human Biologist · Founder',
    org: 'The Ultimate Human',
    tag: 'Wellness',
    initials: 'GB',
  },
  {
    name: 'Danese Rexroad, NP',
    role: 'Nurse Practitioner',
    org: 'Ways2Well',
    tag: 'Practice',
    initials: 'DR',
  },
]

export default function Speakers() {
  return (
    <section className="speakers" id="speakers">
      <div className="speakers__inner">

        <div className="speakers__header">
          <div className="speakers__header-left">
            <h2 className="speakers__title">SPEAKERS</h2>
          </div>
          <div className="speakers__header-right">
            <p className="speakers__subtitle">
              Leading voices across peptide science, regulatory policy,
              regenerative medicine, and clinical practice — curated for impact.
            </p>
          </div>
        </div>

        <div className="speakers__grid">
          {SPEAKERS.map(({ name, role, org, tag, initials }, i) => (
            <div key={i} className="speakers__card">
              <div className="speakers__card-img">
                <span className="speakers__card-monogram" aria-hidden="true">{initials}</span>
              </div>
              <div className="speakers__card-info">
                <span className="speakers__card-tag">{tag}</span>
                <h3 className="speakers__card-name">{name}</h3>
                <p className="speakers__card-role">{role}</p>
                {org && <p className="speakers__card-org">{org}</p>}
              </div>
            </div>
          ))}
        </div>

        <div className="speakers__footer">
          <p className="speakers__footer-text">Draft lineup — speakers confirmed on a rolling basis</p>
        </div>

      </div>
    </section>
  )
}
