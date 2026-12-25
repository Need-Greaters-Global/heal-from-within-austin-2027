import './Speakers.css'
import { publishedSpeakers } from '@/lib/speakers-db'
import SpeakerRows from './SpeakerRows'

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
        <SpeakerRows speakers={speakers} />
      )}
    </section>
  )
}
