'use client'

import './Venue.css'

const VENUE_FEATURES = [
  { label: 'Plenary Hall', detail: '300 seats, theater-style' },
  { label: 'Breakout Rooms', detail: '3 rooms, 50–75 each' },
  { label: 'Exhibit Hall', detail: '2,000–4,000 sq ft' },
  { label: 'VIP Green Room', detail: 'Speaker prep & lounge' },
]

export default function Venue() {
  return (
    <section className="venue" id="venue">
      <div className="venue__inner">

        <div className="venue__header">
          <h2 className="venue__title">VENUE</h2>
        </div>

        <div className="venue__content">
          <div className="venue__info">
            <div className="venue__location">
              <span className="venue__label">Location</span>
              <h3 className="venue__name">Four Seasons Hotel</h3>
              <p className="venue__address">2800 Pennsylvania Ave NW, Washington, DC 20007</p>
              <p className="venue__detail">Five-star hotel in Georgetown, at the edge of Rock Creek Park and steps from the Georgetown waterfront — a short distance from the Kennedy Center and the National Mall.</p>
            </div>

            <div className="venue__accommodation">
              <span className="venue__label">Accommodation</span>
              <div className="venue__features">
                <div className="venue__feature">
                  <span className="venue__feature-label">Room Block</span>
                  <span className="venue__feature-detail">50–100 rooms reserved</span>
                </div>
                <div className="venue__feature">
                  <span className="venue__feature-label">Group Rate</span>
                  <span className="venue__feature-detail">TBA — Summer 2026</span>
                </div>
                <div className="venue__feature">
                  <span className="venue__feature-label">Neighborhood</span>
                  <span className="venue__feature-detail">Georgetown · Foggy Bottom Metro nearby</span>
                </div>
              </div>
            </div>

            <div className="venue__spaces">
              <span className="venue__label">Conference Spaces</span>
              <div className="venue__features">
                {VENUE_FEATURES.map(({ label, detail }, i) => (
                  <div key={i} className="venue__feature">
                    <span className="venue__feature-label">{label}</span>
                    <span className="venue__feature-detail">{detail}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="venue__visual">
            <img
              src="/images/Ballroom.jpg"
              alt="Four Seasons Hotel ballroom, Washington DC"
              className="venue__image"
              loading="lazy"
            />
          </div>
        </div>

      </div>
    </section>
  )
}
