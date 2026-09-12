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
          <p className="legal__updated">Last updated: September 2026</p>

          <div className="legal__content">
            <section className="legal__section">
              <h2>1. Information We Collect</h2>
              <p>When you register for PepMed 2026 or use our website, we may collect the following information:</p>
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
                <li>Issue certificates of attendance</li>
                <li>Improve our website and event experience</li>
                <li>Send relevant communications about AAPM activities (with your consent)</li>
              </ul>
            </section>

            <section className="legal__section">
              <h2>3. Information Sharing</h2>
              <p>We do not sell your personal information. We may share your information with:</p>
              <ul>
                <li>Payment processors to complete transactions</li>
                <li>Accreditation partners for certificate issuance</li>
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

            <section className="legal__section" id="app">
              <h2>7. Mobile App</h2>
              <p>The AAPM Congress 2026 app for iOS and Android is a companion to this website. This section describes what the app collects on top of the website registration data above.</p>
              <ul>
                <li><strong>Sign-in account.</strong> To show your entry ticket, the app asks you to sign in with the email address you registered with. A one-time code is sent to that address; no password is stored. Sign-in accounts are managed by our authentication provider, Clerk.</li>
                <li><strong>Ticket QR code.</strong> Your QR ticket is generated from your registration record and shown only after you sign in. It is not stored on the device beyond the app session.</li>
                <li><strong>Check-in records.</strong> When congress staff scan your ticket at the entrance or at a session, we record the time of the scan. Session check-ins are used to produce continuing medical education (CME) attendance reports.</li>
                <li><strong>Push notifications.</strong> If you allow notifications, the app registers a device push token so we can send you congress announcements. The token is linked to your email only if you are signed in. You can turn notifications off at any time in your device settings.</li>
                <li><strong>Camera.</strong> The camera is used only by congress staff to scan attendee QR codes at check-in. The app does not take photos, record video or audio, or access your photo library.</li>
                <li><strong>Contact form.</strong> Messages sent from the app carry the name, email address, organization and message text you enter. They are stored with the website's contact messages and emailed to the organizers so they can reply.</li>
                <li><strong>Wellness Lounge booking.</strong> Booking an appointment from the app sends your name, email address, phone number, organization, the day, time and service you chose, any add-on interest, and the consent and release you sign by typing your name, together with the version of that text. The booking is stored with the website's Lounge bookings and shared with Arete/Agentis, the independent provider that delivers the Lounge services, so they can prepare for and confirm your visit. A copy of your confirmed reservation is kept on your device so you can show it at the Lounge desk; it is removed when you delete the app.</li>
                <li><strong>My Schedule.</strong> Sessions you star are saved only on your device and are never sent to us.</li>
                <li><strong>Partner welcome screen.</strong> The one-time welcome screen shown at first launch introduces a congress partner. Whether you viewed or skipped it is not transmitted anywhere.</li>
              </ul>
              <p>The app contains no advertising and no third-party analytics or tracking SDKs. It does not collect your location or contacts.</p>
              <p><strong>Deleting your account.</strong> You can delete your sign-in account from inside the app at any time: open the Ticket tab, sign in, and choose <em>Delete account</em>. This permanently removes your sign-in account and its data from our authentication provider. Your congress registration is a separate record held under section 1 and is not affected; to have it deleted as well, contact us at <a href="mailto:conference@pepmed.org">conference@pepmed.org</a>.</p>
            </section>

            <section className="legal__section">
              <h2>8. Data Retention</h2>
              <p>We retain your personal information for as long as necessary to fulfill the purposes outlined in this policy, comply with legal obligations, and resolve disputes. Registration data is retained for up to 3 years following the event for record-keeping purposes.</p>
            </section>

            <section className="legal__section">
              <h2>9. Changes to This Policy</h2>
              <p>We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated revision date. Continued use of the website after changes constitutes acceptance of the revised policy.</p>
            </section>

            <section className="legal__section">
              <h2>10. Contact</h2>
              <p>For privacy-related inquiries, please contact us at <a href="mailto:conference@pepmed.org">conference@pepmed.org</a>.</p>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
