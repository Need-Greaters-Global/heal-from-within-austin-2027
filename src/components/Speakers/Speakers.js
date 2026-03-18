'use client'

import './Speakers.css'

const SPEAKERS = [
  {
    name: 'Dr. Pradeep Albert',
    role: 'Co-Founder & Chief Medical Officer',
    org: 'AAPM',
    tag: 'Keynote',
    img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face',
  },
  {
    name: 'Lee Rosebush',
    role: 'Co-Founder & Chief Pharmacy Officer',
    org: '503bs.org',
    tag: 'Keynote',
    img: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop&crop=face',
  },
  {
    name: 'Speaker TBA',
    role: 'Endocrinology',
    org: '',
    tag: 'Clinical',
    img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face',
  },
  {
    name: 'Speaker TBA',
    role: 'FDA Regulatory Affairs',
    org: '',
    tag: 'Policy',
    img: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
  },
  {
    name: 'Speaker TBA',
    role: 'Compounding Pharmacy',
    org: '',
    tag: 'Practice',
    img: 'https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=400&h=400&fit=crop&crop=face',
  },
  {
    name: 'Speaker TBA',
    role: 'Peptide Research',
    org: '',
    tag: 'Research',
    img: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&h=400&fit=crop&crop=face',
  },
  {
    name: 'Speaker TBA',
    role: 'Regenerative Medicine',
    org: '',
    tag: 'Clinical',
    img: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=400&fit=crop&crop=face',
  },
  {
    name: 'Speaker TBA',
    role: 'Legislative Advocacy',
    org: '',
    tag: 'Policy',
    img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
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
              Leading voices in peptide therapeutics, regulatory policy,
              and clinical practice — curated for impact.
            </p>
          </div>
        </div>

        <div className="speakers__grid">
          {SPEAKERS.map(({ name, role, org, tag, img }, i) => (
            <div key={i} className="speakers__card">
              <div className="speakers__card-img">
                <img src={img} alt={name} className="speakers__card-photo" loading="lazy" />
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
          <p className="speakers__footer-text">Full speaker lineup announced Summer 2026</p>
        </div>

      </div>
    </section>
  )
}
