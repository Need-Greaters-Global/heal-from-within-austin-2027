import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import './legal.css'

export default function TermsPage() {
  return (
    <>
      <Navbar dark={false} />

      <div className="legal">
        <div className="legal__inner">
          <h1 className="legal__title">Terms of Service</h1>
          <p className="legal__updated">Last updated: March 2026</p>

          <div className="legal__content">
            <section className="legal__section">
              <h2>1. Acceptance of Terms</h2>
              <p>By accessing or using the website of the American Academy of Peptide Medicine ("AAPM"), including registering for the AAPM Congress 2026, you agree to be bound by these Terms of Service. If you do not agree, please do not use this website.</p>
            </section>

            <section className="legal__section">
              <h2>2. Event Registration</h2>
              <p>Registration for the AAPM Congress 2026 is subject to availability and confirmation. By registering, you agree to provide accurate and complete information. AAPM reserves the right to refuse or cancel registrations at its discretion.</p>
            </section>

            <section className="legal__section">
              <h2>3. Payment and Refunds</h2>
              <p>All registration fees are due at the time of registration. Payments are processed securely through our third-party payment provider. Registration fees are non-refundable but may be transferred to another attendee by contacting conference@pepmed.org at least 14 days prior to the event.</p>
            </section>

            <section className="legal__section">
              <h2>4. Event Changes</h2>
              <p>AAPM reserves the right to modify the event program, speakers, schedule, or venue. In the unlikely event of cancellation, registered attendees will receive a full refund of registration fees. AAPM is not responsible for travel or accommodation costs.</p>
            </section>

            <section className="legal__section">
              <h2>5. Code of Conduct</h2>
              <p>All attendees are expected to conduct themselves professionally and respectfully. AAPM reserves the right to remove any attendee who engages in disruptive, harassing, or inappropriate behavior without refund.</p>
            </section>

            <section className="legal__section">
              <h2>6. Intellectual Property</h2>
              <p>All content presented at the AAPM Congress, including presentations, materials, and recordings, is the intellectual property of AAPM and/or the respective speakers. Unauthorized recording, reproduction, or distribution is prohibited.</p>
            </section>

            <section className="legal__section">
              <h2>7. Photography and Recording</h2>
              <p>AAPM may photograph or record portions of the event for promotional and educational purposes. By attending, you consent to the use of your image or likeness in such materials.</p>
            </section>

            <section className="legal__section">
              <h2>8. Limitation of Liability</h2>
              <p>AAPM shall not be liable for any indirect, incidental, or consequential damages arising from your participation in the event or use of this website. Our total liability shall not exceed the amount of your registration fee.</p>
            </section>

            <section className="legal__section">
              <h2>9. Governing Law</h2>
              <p>These terms shall be governed by the laws of the District of Columbia, United States, without regard to conflict of law principles.</p>
            </section>

            <section className="legal__section">
              <h2>10. Contact</h2>
              <p>For questions regarding these terms, please contact us at <a href="mailto:conference@pepmed.org">conference@pepmed.org</a>.</p>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
