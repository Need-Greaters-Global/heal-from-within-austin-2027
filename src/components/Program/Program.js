'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { DAYS, TYPE_LABELS } from './program-data'
import './Program.css'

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

        <p className="program__disclaimer">
          Draft agenda — sessions, speakers, and timing subject to change. CE credit pending accreditation.
        </p>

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
                <span className="program__modal-label">Speaker(s)</span>
                <span className="program__modal-speaker-name">{modal.speaker}</span>
                {modal.institution && <p className="program__modal-bio">{modal.institution}</p>}
              </div>
            )}

            {(modal.ceTrack || modal.moderator) && (
              <div className="program__modal-meta">
                {modal.ceTrack && (
                  <div className="program__modal-meta-item">
                    <span className="program__modal-meta-label">CE Track</span>
                    <span className="program__modal-meta-value">{modal.ceTrack}</span>
                  </div>
                )}
                {modal.ceHrs && (
                  <div className="program__modal-meta-item">
                    <span className="program__modal-meta-label">CE Hours</span>
                    <span className="program__modal-meta-value">{modal.ceHrs}</span>
                  </div>
                )}
                {modal.moderator && (
                  <div className="program__modal-meta-item">
                    <span className="program__modal-meta-label">Moderator</span>
                    <span className="program__modal-meta-value">{modal.moderator}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
