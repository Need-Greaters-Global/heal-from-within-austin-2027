'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import './Program.css'

const DAYS = [
  {
    id: 'day1',
    label: 'Day 1',
    date: 'Friday, September 18',
    theme: 'Policy, Advocacy & the Peptide Landscape',
    sessions: [
      { time: '8:00 AM', title: 'Registration & Coffee', type: 'break' },
      { time: '9:00 AM', title: 'Opening Keynote', type: 'keynote', speaker: 'Dr. Pradeep Albert',
        description: 'Setting the vision for the future of peptide medicine — where we\'ve been, where we\'re going, and why this moment matters.',
        bio: 'Co-Founder & Chief Medical Officer of AAPM. Leading authority in peptide therapeutics with decades of clinical experience.' },
      { time: '10:00 AM', title: 'Regulatory Keynote', type: 'keynote', speaker: 'Speaker TBA',
        description: 'A deep dive into the current FDA regulatory landscape for peptide therapies, including recent reclassification updates and what they mean for practitioners.',
        bio: 'To be announced.' },
      { time: '11:00 AM', title: 'Category 1 Reclassification: Implementation & Impact', type: 'panel', speaker: 'Panel',
        description: 'HHS is moving ~14 of 19 restricted peptides back to Category 1. This panel examines how reclassification will be implemented, monitored, and what gaps remain.',
        bio: 'Panel of regulatory experts, pharmacy leaders, and clinical practitioners.' },
      { time: '12:00 PM', title: 'Lunch & Networking', type: 'break' },
      { time: '1:00 PM', title: 'Legislative Panel: Peptide Access & Policy', type: 'panel', speaker: 'Panel',
        description: 'Congressional staff and policy advocates discuss the legislative path forward for expanding patient access to peptide therapies.',
        bio: 'Congressional representatives and healthcare policy advisors.' },
      { time: '2:00 PM', title: 'Patient Access: Bridging Gaps in Peptide Therapy', type: 'session', speaker: 'Speaker TBA',
        description: 'Identifying and addressing the barriers patients face in accessing peptide treatments — insurance, availability, education, and provider awareness.',
        bio: 'To be announced.' },
      { time: '3:00 PM', title: 'Industry Panel: Manufacturing & Supply Chain', type: 'panel', speaker: 'Panel',
        description: 'Peptide manufacturers and compounding facilities discuss quality standards, supply chain resilience, and scaling production to meet growing demand.',
        bio: 'Leaders from peptide manufacturing and compounding pharmacy sectors.' },
      { time: '3:45 PM', title: 'Break', type: 'break' },
      { time: '4:00 PM', title: 'Pharmacy Track: Compounding & Compliance', type: 'session', speaker: 'Speaker TBA',
        description: 'Best practices in peptide compounding, regulatory compliance under 503A and 503B frameworks, and quality assurance protocols.',
        bio: 'To be announced.' },
      { time: '5:00 PM', title: 'Certification & Education: AAPM Pathways', type: 'session', speaker: 'Speaker TBA',
        description: 'Overview of AAPM\'s certification program, continuing education modules, and how to become a certified peptide medicine practitioner.',
        bio: 'To be announced.' },
      { time: '6:30 PM', title: 'VIP Reception', type: 'special',
        description: 'Exclusive networking event for speakers, sponsors, and VIP attendees.' },
    ],
  },
  {
    id: 'day2',
    label: 'Day 2',
    date: 'Saturday, September 19',
    theme: 'The Science & Practice of Peptide Medicine',
    sessions: [
      { time: '8:00 AM', title: 'Registration & Coffee', type: 'break' },
      { time: '9:00 AM', title: 'Clinical/Research Keynote', type: 'keynote', speaker: 'Speaker TBA',
        description: 'Cutting-edge clinical research in peptide therapeutics — from molecular mechanisms to patient outcomes.',
        bio: 'To be announced.' },
      { time: '10:00 AM', title: 'Evidence-Based Peptide Therapeutics', type: 'session', speaker: 'Speaker TBA',
        description: 'Reviewing the clinical evidence supporting peptide therapies across endocrinology, regenerative medicine, anti-aging, and sports medicine.',
        bio: 'To be announced.' },
      { time: '11:00 AM', title: 'Emerging Research in Peptide Science', type: 'session', speaker: 'Speaker TBA',
        description: 'New frontiers in peptide research — novel compounds, delivery systems, and therapeutic applications currently in development.',
        bio: 'To be announced.' },
      { time: '12:00 PM', title: 'Lunch & Poster Session', type: 'break' },
      { time: '1:00 PM', title: 'Clinical Workshops (3 parallel tracks)', type: 'workshop', speaker: 'Multiple',
        description: 'Hands-on clinical workshops covering peptide dosing protocols, patient monitoring, and case-based learning across three specialty tracks.',
        bio: 'Led by experienced clinicians and researchers.' },
      { time: '2:30 PM', title: 'Advanced Workshops (3 parallel tracks)', type: 'workshop', speaker: 'Multiple',
        description: 'Advanced-level workshops for experienced practitioners — complex cases, combination therapies, and emerging treatment paradigms.',
        bio: 'Led by senior faculty and clinical experts.' },
      { time: '3:45 PM', title: 'Break', type: 'break' },
      { time: '4:00 PM', title: 'Global Perspectives on Peptide Medicine', type: 'panel', speaker: 'Panel',
        description: 'International experts share how peptide medicine is evolving globally — regulatory differences, adoption rates, and cross-border research collaborations.',
        bio: 'International panel of researchers and practitioners.' },
      { time: '5:00 PM', title: 'Business Meeting & Awards', type: 'special',
        description: 'AAPM annual business meeting and recognition of outstanding contributions to peptide medicine.' },
      { time: '5:45 PM', title: 'Closing Keynote', type: 'keynote', speaker: 'Speaker TBA',
        description: 'Synthesizing the congress takeaways and charting the course for the year ahead in peptide medicine.',
        bio: 'To be announced.' },
      { time: '6:30 PM', title: 'Conference Close', type: 'break' },
    ],
  },
]

const TYPE_LABELS = {
  keynote: 'Keynote',
  panel: 'Panel',
  session: 'Session',
  workshop: 'Workshop',
  special: 'Event',
  break: null,
}

export default function Program() {
  const [activeDay, setActiveDay] = useState('day1')
  const [modal, setModal] = useState(null)
  const day = DAYS.find((d) => d.id === activeDay)

  useEffect(() => {
    if (modal) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [modal])

  function handleDayChange(id) {
    setActiveDay(id)
    setModal(null)
  }

  function openModal(session) {
    if (session.type === 'break') return
    setModal(session)
  }

  return (
    <>
    <section className="program" id="program">
      <div className="program__inner">

        <div className="program__header">
          <h2 className="program__title">PROGRAM</h2>
          <div className="program__tabs">
            {DAYS.map(({ id, label, date }) => (
              <button
                key={id}
                className={`program__tab ${activeDay === id ? 'program__tab--active' : ''}`}
                onClick={() => handleDayChange(id)}
              >
                <span className="program__tab-label">{label}</span>
                <span className="program__tab-date">{date}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="program__theme">
          <span className="program__theme-text">{day.theme}</span>
        </div>

        <div className="program__schedule">
          {day.sessions.map((session, i) => (
            <div
              key={i}
              className={`program__row ${session.type === 'break' ? 'program__row--break' : 'program__row--clickable'}`}
              onClick={() => openModal(session)}
            >
              <div className="program__time">
                <span className="program__time-text">{session.time}</span>
              </div>
              <div className="program__session">
                <div className="program__session-main">
                  <h3 className="program__session-title">{session.title}</h3>
                  {session.speaker && <span className="program__session-speaker">{session.speaker}</span>}
                </div>
                {TYPE_LABELS[session.type] && (
                  <span className={`program__session-type program__session-type--${session.type}`}>
                    {TYPE_LABELS[session.type]}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>

    </section>

      {modal && createPortal(
        <div className="program__overlay" onClick={() => setModal(null)}>
          <div className="program__modal" onClick={(e) => e.stopPropagation()}>
            <button className="program__modal-close" onClick={() => setModal(null)}>
              <span>×</span>
            </button>

            <div className="program__modal-header">
              {TYPE_LABELS[modal.type] && (
                <span className={`program__session-type program__session-type--${modal.type}`}>
                  {TYPE_LABELS[modal.type]}
                </span>
              )}
              <span className="program__modal-time">{modal.time}</span>
            </div>

            <h3 className="program__modal-title">{modal.title}</h3>

            {modal.description && (
              <p className="program__modal-desc">{modal.description}</p>
            )}

            {modal.speaker && (
              <div className="program__modal-speaker">
                <span className="program__modal-label">Speaker</span>
                <span className="program__modal-speaker-name">{modal.speaker}</span>
                {modal.bio && <p className="program__modal-bio">{modal.bio}</p>}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
