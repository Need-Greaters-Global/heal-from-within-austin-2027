'use client'

import './Speakers.css'

// Confirmed lineup — source: Sara Totri call, Jul 31 2026.
// Only names Sara explicitly cleared appear here. Removed that day: John Bel
// Edwards, Dr. Mark Hyman, Gary Brecka, Danese Rexroad. More names expected
// Mon/Tue — add only on her confirmation.
// Order matters — the grid is 4-across, so the first four fill the top row.
// Lineup order per Sara, Aug 4 2026: Tatem, Means, Robichaux, Buhler pulled to
// the top row; Albert dropped down (his tag also went Keynote → Medical).
// Aug 11 2026: four names appended from Sara's photo drop — Yurth, LaValle,
// Kupiec, Boes. Sara reviewed the same day and held two of the drop back until
// she confirms them: Jay Bhaumik (Founder & CEO, Thesis Pharmacy) and Dr. Matt
// Cook (Founder & President, BioReset Medical). Their photos are staged at
// /images/speakers/{jay-bhaumik,matt-cook}.jpg — do not restore either without
// her go-ahead.
// LaValle carries his A4M/IPS peptide chairs per Sara, not his Life Time title.
// Aug 12 2026: Lilly Beach cleared by Sara — her title is Sara's wording. Full
// bio still to come, and her tag is a placeholder until it lands.
// Aug 18 2026: Tatem's headshot and affiliation updated (Corporate Director of
// Men's Health, U.S. Urology Partners) per Sara's forward of his Aug 17 email.
const SPEAKERS = [
  {
    name: 'Dr. Alex Tatem, MD',
    role: "Corporate Director of Men's Health · Fellowship-Trained Men's Health Specialist",
    org: 'U.S. Urology Partners',
    tag: "Men's Health",
    initials: 'AT',
    img: '/images/speakers/alex-tatem.jpg',
  },
  {
    name: 'Calley Means',
    role: 'Senior Advisor, U.S. Dept. of Health & Human Services · Co-Founder',
    org: 'TrueMed',
    tag: 'Policy',
    initials: 'CM',
    img: '/images/speakers/calley-means.jpg',
  },
  {
    name: 'Chad Robichaux',
    role: 'Founder & President · Fmr. Force Recon Marine',
    org: 'Mighty Oaks Foundation',
    tag: 'Veteran Health',
    initials: 'CR',
    img: '/images/speakers/chad-robichaux.jpg',
  },
  {
    name: 'Brigham Buhler',
    role: 'Founder & CEO',
    org: 'Ways2Well / ReviveRx',
    tag: 'Practice',
    initials: 'BB',
    img: '/images/speakers/brigham-buhler.jpg',
  },
  {
    name: 'Dr. Ricardo Rosselló, Ph.D.',
    role: 'Fmr. Governor of PR · U.S. Congressional Delegate · CVO',
    org: 'RMI Health',
    tag: 'Policy & Science',
    initials: 'RR',
    img: '/images/speakers/ricardo-rosello.jpg',
  },
  {
    name: 'Governor Phil Bryant',
    role: 'Fmr. Governor of MS · Senior Advisor',
    org: 'America First Policy Institute',
    tag: 'Policy',
    initials: 'PB',
    img: '/images/speakers/phil-bryant.jpg',
  },
  {
    name: 'Lee Rosebush',
    role: 'Government Advisory Board',
    org: 'AAPM',
    tag: 'Policy',
    initials: 'LR',
    img: '/images/speakers/lee-rosebush.jpg',
  },
  {
    name: 'Dr. Pradeep Albert, MD',
    role: 'Medical Advisory Board',
    org: 'AAPM',
    tag: 'Medical',
    initials: 'PA',
    img: '/images/speakers/pradeep-albert.jpg',
  },
  {
    name: 'Chuck Meeker, Ph.D., Esq.',
    role: 'Founder · Attorney & Scientist',
    org: 'Hyagen Medical',
    tag: 'Legal',
    initials: 'CM',
    img: '/images/speakers/chuck-meeker.jpg',
  },
  {
    name: 'Jimmy St. Louis',
    role: 'CEO · President, Personalized Health Association',
    org: 'Agentis Longevity',
    tag: 'Longevity',
    initials: 'JS',
    img: '/images/speakers/jimmy-st-louis.jpg',
  },
  {
    name: 'Dr. Elizabeth Yurth, MD',
    role: 'Co-Founder & Chief Medical Officer',
    org: 'Boulder Longevity Institute',
    tag: 'Longevity',
    initials: 'EY',
    img: '/images/speakers/elizabeth-yurth.jpg',
  },
  {
    name: 'James LaValle, R.Ph., CCN',
    role: 'Chair, Peptide Certification Program · Chair, International Peptide Society',
    org: 'A4M / IPS',
    tag: 'Peptide Education',
    initials: 'JL',
    img: '/images/speakers/james-lavalle.jpg',
  },
  {
    name: 'Thomas Kupiec, Ph.D.',
    role: 'Founder & CEO',
    org: 'ARL Bio Pharma',
    tag: 'Testing & Quality',
    initials: 'TK',
    img: '/images/speakers/thomas-kupiec.jpg',
  },
  {
    name: 'Michael Boes',
    role: "Chief MAHA Officer · Fmr. Senior Advisor, U.S. Dept. of Health & Human Services",
    org: "Steak 'n Shake",
    tag: 'Policy',
    initials: 'MB',
    img: '/images/speakers/michael-boes.jpg',
  },
  {
    name: 'Lilly Beach',
    role: 'Chief Executive Officer',
    org: 'American Sciences',
    tag: 'Industry',
    initials: 'LB',
    img: '/images/speakers/lilly-beach.jpg',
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
          {SPEAKERS.map(({ name, role, org, tag, initials, img }, i) => (
            <div key={i} className="speakers__card">
              <div className="speakers__card-img">
                {img ? (
                  <img className="speakers__card-photo" src={img} alt={name} loading="lazy" />
                ) : (
                  <span className="speakers__card-monogram" aria-hidden="true">{initials}</span>
                )}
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
