import './Speakers.css'
import { publishedSpeakers } from '@/lib/speakers-db'
import { initials, photoUrl } from '@/lib/speakers'

// Who is speaking. The names, words and pictures come from the Speakers tab in
// /admin; with nobody published yet this is the placeholder.
export default async function Speakers() {
  const speakers = await publishedSpeakers()

  return (
    <section className="spk" id="speakers" aria-labelledby="spk-title">
      <h2 className="spk__title" id="spk-title">
        Speakers
      </h2>

      {speakers.length === 0 ? (
        <p className="spk__soon">
          The first speakers will be announced soon.{' '}
          <a className="spk__link" href="#notify">
            Join the list to hear first
          </a>
        </p>
      ) : (
        <ul className="spk__grid">
          {speakers.map((speaker) => {
            const src = photoUrl(speaker)
            return (
              <li className="spk__card" key={speaker.id}>
                {src ? (
                  <img className="spk__photo" src={src} alt="" loading="lazy" decoding="async" />
                ) : (
                  <span className="spk__photo spk__photo--none" aria-hidden="true">
                    {initials(speaker.name)}
                  </span>
                )}
                <h3 className="spk__name">{speaker.name}</h3>
                {speaker.title ? <p className="spk__line">{speaker.title}</p> : null}
                {speaker.organization ? <p className="spk__line">{speaker.organization}</p> : null}
                {speaker.bio ? (
                  <details className="spk__bio">
                    <summary>
                      Biography<span className="spk__sr"> of {speaker.name}</span>
                    </summary>
                    <p>{speaker.bio}</p>
                  </details>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
