'use client'

import './About.css'

const PILLARS = [
  {
    number: '01',
    title: 'Science',
    text: '20+ sessions bridging bench research to bedside practice from leading peptide clinicians and researchers.',
  },
  {
    number: '02',
    title: 'Policy',
    text: 'Congress is in session. FDA, NIH, and HHS are next door. Shape the future of peptide regulation where decisions are made.',
  },
  {
    number: '03',
    title: 'Practice',
    text: 'Clinical sessions for physicians and pharmacists. Real protocols, real cases, real clinical outcomes.',
  },
  {
    number: '04',
    title: 'Community',
    text: '300 physicians, pharmacists, manufacturers, researchers, and legislators — the entire peptide ecosystem, one roof.',
  },
]

export default function About() {
  return (
    <section className="about">
      <div className="about__inner">

        <div className="about__header">
          <h2 className="about__headline">
            No organization combines clinical education, research,
            manufacturing, pharmacy, <em>and</em> legislative advocacy
            in a single peptide-focused event.
          </h2>
          <p className="about__context">
            On July 23&ndash;24, the FDA&rsquo;s Pharmacy Compounding Advisory
            Committee voted to recommend six of seven nominated peptides for the
            503A Bulks List: BPC-157, KPV, TB-500, MOTS-c, Semax, and Epitalon.
            Five additional peptides go before the committee by February 2027,
            and FDA rulemaking remains the deciding step. This congress meets in
            that window, while the record is still being built.
          </p>
        </div>

        <div className="about__pillars">
          {PILLARS.map(({ number, title, text }) => (
            <div key={number} className="about__pillar">
              <div className="about__pillar-head">
                <span className="about__pillar-num">{number}</span>
                <h3 className="about__pillar-title">{title}</h3>
              </div>
              <p className="about__pillar-text">{text}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
