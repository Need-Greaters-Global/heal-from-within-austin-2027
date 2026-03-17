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
          <p className="legal__updated">Last updated: March 2026</p>

          <div className="legal__content">
            <section className="legal__section">
              <h2>1. Information We Collect</h2>
              <p>When you register for the AAPM Congress 2026 or use our website, we may collect the following information:</p>
              <ul>
                <li>Name, email address, and professional title</li>
                <li>Organization and role</li>
                <li>Payment information (processed securely by our payment provider)</li>
                <li>Dietary requirements or accessibility needs</li>
                <li>Website usage data through analytics tools</li>
              </ul>
            </section>

            <section className="legal__section">
              <h2>2. How We Use Your Information</h2>
              <p>We use your personal information to:</p>
              <ul>
                <li>Process your event registration and payment</li>
                <li>Communicate event details, updates, and logistics</li>
                <li>Issue CME certificates and credits</li>
                <li>Improve our website and event experience</li>
                <li>Send relevant communications about AAPM activities (with your consent)</li>
              </ul>
            </section>

            <section className="legal__section">
              <h2>3. Information Sharing</h2>
              <p>We do not sell your personal information. We may share your information with:</p>
              <ul>
                <li>Payment processors to complete transactions</li>
                <li>CME accreditation partners for credit issuance</li>
                <li>Event venue and service providers as necessary for event operations</li>
                <li>Law enforcement when required by law</li>
              </ul>
              <p>Sponsor and exhibitor access to attendee information is limited to aggregate, anonymized data unless you explicitly opt in.</p>
            </section>

            <section className="legal__section">
              <h2>4. Data Security</h2>
              <p>We implement industry-standard security measures to protect your personal information, including encryption of data in transit and at rest. Payment information is handled exclusively by PCI-compliant third-party processors and is never stored on our servers.</p>
            </section>

            <section className="legal__section">
              <h2>5. Cookies and Analytics</h2>
              <p>Our website uses cookies and analytics tools (such as Google Analytics) to understand how visitors interact with our site. You can control cookie preferences through your browser settings. We use this data in aggregate to improve user experience.</p>
            </section>

            <section className="legal__section">
              <h2>6. Your Rights</h2>
              <p>You have the right to:</p>
              <ul>
                <li>Access the personal information we hold about you</li>
                <li>Request correction of inaccurate information</li>
                <li>Request deletion of your personal information</li>
                <li>Opt out of marketing communications at any time</li>
                <li>Withdraw consent for data processing</li>
              </ul>
              <p>To exercise any of these rights, contact us at <a href="mailto:conference@pepmed.org">conference@pepmed.org</a>.</p>
            </section>

            <section className="legal__section">
              <h2>7. Data Retention</h2>
              <p>We retain your personal information for as long as necessary to fulfill the purposes outlined in this policy, comply with legal obligations, and resolve disputes. Registration data is retained for up to 3 years following the event for CME record-keeping purposes.</p>
            </section>

            <section className="legal__section">
              <h2>8. Changes to This Policy</h2>
              <p>We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated revision date. Continued use of the website after changes constitutes acceptance of the revised policy.</p>
            </section>

            <section className="legal__section">
              <h2>9. Contact</h2>
              <p>For privacy-related inquiries, please contact us at <a href="mailto:conference@pepmed.org">conference@pepmed.org</a>.</p>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
