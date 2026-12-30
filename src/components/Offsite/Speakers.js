import './Speakers.css'
import { publishedSpeakers } from '@/lib/speakers-db'
import SpeakerRows from './SpeakerRows'

// Who is speaking. The names, words and pictures come from the Speakers tab in
// /admin. The site opens without speakers (Ali, 2026-12-25), so with nobody
// published there is no section at all, and publishing the first one brings
// it in.
export default async function Speakers() {
  const speakers = await publishedSpeakers()
  if (speakers.length === 0) return null

  return (
    <section className="spk" id="speakers" aria-labelledby="spk-title">
      <h2 className="spk__title" id="spk-title">
        Speakers
      </h2>
      <SpeakerRows speakers={speakers} />
    </section>
  )
}
