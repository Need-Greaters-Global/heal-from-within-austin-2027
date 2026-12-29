import PageShell from '@/components/PageShell/PageShell'
import './Sponsorship.css'
import ContactForm from '@/components/Contact/ContactForm'
import { SPONSORSHIP } from './sponsorship-data'

// The sponsorship page. Built on the contact page's layout and styles (.cn),
// because it is the same thing with a subject: a few words on the left, a form
// to the organizers on the right. Only the expo hall details are its own.
export default function Sponsorship() {
  const { title, intro, details, photos, photosTitle, photosNote } = SPONSORSHIP

  return (
    <PageShell>
      <div className="cn__body">
        <div className="cn__left">
          <h1 className="cn__title">{title}</h1>

          <div className="cn__notes">
            {intro.map((line) => (
              <p className="cn__note" key={line}>
                {line}
              </p>
            ))}
          </div>

          {details.length > 0 ? (
            <dl className="sps__details">
              {details.map((detail) => (
                <div className="sps__detail" key={detail.title}>
                  <dt className="sps__term">{detail.title}</dt>
                  <dd className="cn__note">{detail.text}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <div className="cn__right">
          <ContactForm
            topic="sponsorship"
            organizationLabel="Company or organization"
            organizationRequired
            submitLabel="Send inquiry"
            doneTitle="Your inquiry is with us"
            doneNote="Someone will read it and write back about the expo hall."
          />
        </div>
      </div>

      <section className="sps__hall" aria-labelledby="sps-hall">
        <div className="sps__hallhead">
          <h2 className="sps__halltitle" id="sps-hall">
            {photosTitle}
          </h2>
          <p className="cn__note">{photosNote}</p>
        </div>
        <div className="sps__photos">
          {photos.map((photo) => (
            <img
              className="sps__photo"
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              width={photo.w}
              height={photo.h}
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      </section>
    </PageShell>
  )
}
