'use client'

import { useState } from 'react'
import { DAYS, TYPE_LABELS, PERIOD_LABELS, groupByPeriod } from './program-data'
import './Program.css'

export default function Program() {
  const [activeDay, setActiveDay] = useState('day1')
  const day = DAYS.find((d) => d.id === activeDay)
  const groups = groupByPeriod(day.sessions)

  return (
    <section className="program" id="program">
      <div className="program__inner">

        <div className="program__header">
          <h2 className="program__title">PROGRAM</h2>
          <div className="program__tabs">
            {DAYS.map(({ id, label, date }) => (
              <button
                key={id}
                className={`program__tab ${activeDay === id ? 'program__tab--active' : ''}`}
                onClick={() => setActiveDay(id)}
              >
                <span className="program__tab-label">{label}</span>
                <span className="program__tab-date">{date}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="program__theme">
          {day.accreditation && (
            <img
              className="program__accreditation-logo"
              src={day.accreditation.logo}
              alt={day.accreditation.name}
            />
          )}
          <div className="program__theme-row">
            <span className="program__theme-text">{day.theme}</span>
            <span className="program__status">In Development · Subject to Change</span>
          </div>
          {day.note && <span className="program__theme-note">{day.note}</span>}
        </div>

        <div className="program__schedule">
          {groups.map(({ period, sessions }) => (
            <div key={period} className="program__group">
              <div className="program__period">
                <span className="program__period-text">{PERIOD_LABELS[period]}</span>
              </div>

              {sessions.map((session) => (
                <div
                  key={session.index}
                  className={`program__row ${session.type === 'break' ? 'program__row--break' : ''}`}
                >
                  <div className="program__num">
                    <span className="program__num-text">
                      {session.time || String(session.index).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="program__session">
                    <div className="program__session-main">
                      <div className="program__session-titlerow">
                        <h3 className="program__session-title">{session.title}</h3>
                        {session.sponsor && (
                          <span className="program__sponsor">
                            <span className="program__sponsor-label">Sponsored by</span>
                            <img
                              className="program__sponsor-logo"
                              src={session.sponsor.logo}
                              alt={session.sponsor.name}
                            />
                          </span>
                        )}
                      </div>
                      {session.topic && (
                        <span className="program__session-topic">{session.topic}</span>
                      )}
                      {session.speakers && (
                        <ul className="program__speakers">
                          {session.speakers.map((speaker) => (
                            <li key={speaker.name} className="program__speaker">
                              {speaker.role && (
                                <span className="program__speaker-role">{speaker.role} · </span>
                              )}
                              <span className="program__speaker-name">{speaker.name}</span>
                              {speaker.org && (
                                <span className="program__speaker-org"> · {speaker.org}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                      {session.tba && (
                        <span className="program__tba">{session.tba}</span>
                      )}
                      {session.description && (
                        <div className="program__session-desc">
                          {session.description.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                          ))}
                        </div>
                      )}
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
          ))}
        </div>

        <p className="program__disclaimer">
          Tentative program. Sessions and times are subject to change, and additional speakers
          will be announced as they are confirmed.
          {!day.accreditation && ' Continuing education credit is not yet available and is pending accreditation.'}
        </p>

      </div>
    </section>
  )
}
