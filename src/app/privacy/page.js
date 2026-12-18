import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import '../terms/legal.css'

export default function PrivacyPage() {
  return (
    <>
      <Navbar dark={false} />

      <div className="legal">
        <div className="legal__inner">
          <h1 className="legal__title">Privacy Policy</h1>
          <p className="legal__updated">Last updated: December 2026</p>

          <div className="legal__content">
            <section className="legal__section">
              <h2>1. Information We Collect</h2>
              <p>This site is an announcement page for Heal From Within 2027. Two things on it ask you for anything, and between them this is everything we take:</p>
              <ul>
                <li><strong>The announcement list.</strong> Your name, your email address, and which group you tell us you belong to.</li>
                <li><strong>The contact form.</strong> Your name, your email address, your practice or organization, and the message you write.</li>
              </ul>
              <p>The site also records ordinary usage data, described in section 5. Registration is not open, so we ask for no payment details and no professional credentials, and we hold none.</p>
            </section>

            <section className="legal__section">
              <h2>2. How We Use Your Information</h2>
              <p>We use what you give us to:</p>
              <ul>
                <li>Write to you when registration opens, if you asked to be told</li>
                <li>Reply to a message you sent us</li>
                <li>Understand how the site is used, in aggregate</li>
              </ul>
              <p>Nothing else. Every email we send carries a link that takes you off the list, and you can ask us to remove you at any time.</p>
            </section>

            <section className="legal__section">
              <h2>3. Information Sharing</h2>
              <p>We do not sell your personal information and we do not pass it to sponsors or exhibitors. We share it only with the services that run this site on our behalf, such as our hosting and email providers, and with law enforcement when the law requires it.</p>
            </section>

            <section className="legal__section">
              <h2>4. Data Security</h2>
              <p>We implement industry-standard security measures to protect your personal information, including encryption of data in transit and at rest.</p>
            </section>

            <section className="legal__section">
              <h2>5. Cookies and Analytics</h2>
              <p>Our website uses cookies and analytics tools to understand how visitors interact with our site. You can control cookie preferences through your browser settings and through the consent notice on this site. We use this data in aggregate to improve the experience.</p>
            </section>

            <section className="legal__section">
              <h2>6. Your Rights</h2>
              <p>You have the right to:</p>
              <ul>
                <li>Access the personal information we hold about you</li>
                <li>Request correction of inaccurate information</li>
                <li>Request deletion of your personal information</li>
                <li>Opt out of our emails at any time</li>
                <li>Withdraw consent for data processing</li>
              </ul>
              <p>To exercise any of these rights, write to us through <a href="/contact">the contact page</a>.</p>
            </section>

            <section className="legal__section">
              <h2>7. Data Retention</h2>
              <p>We keep what you gave us for as long as it serves the purpose you gave it for: the announcement list until the conference is over or until you leave it, whichever comes first, and a message you sent us for as long as we may need it to answer you and to keep a record of the exchange. Ask us to delete either and we will.</p>
            </section>

            <section className="legal__section">
              <h2>8. Changes to This Policy</h2>
              <p>We may update this Privacy Policy from time to time, and will when registration opens and the site begins to take more than a name and an address. Changes will be posted on this page with an updated revision date.</p>
            </section>

            <section className="legal__section">
              <h2>9. Contact</h2>
              <p>For privacy-related inquiries, please write to us through <a href="/contact">the contact page</a>.</p>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
