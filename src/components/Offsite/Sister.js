import './Sister.css'
import { SISTER } from './sister-data'

// Between the poster and the gallery. The navy half belongs to the poster above
// it and speaks for this conference; the white half belongs to the gallery
// below and says whose pictures those are. The edge between them is the point.
export default function Sister() {
  return (
    <>
      <section className="st" aria-labelledby="st-title">
        <h2 className="st__title" id="st-title">
          {SISTER.title}
        </h2>
        <p className="st__text">{SISTER.text}</p>
      </section>

      <div className="st__before">
        <p className="st__label">{SISTER.before.label}</p>
        <p className="st__caption">{SISTER.before.text}</p>
      </div>
    </>
  )
}
