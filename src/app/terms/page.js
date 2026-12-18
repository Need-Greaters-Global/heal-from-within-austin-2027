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
          <p className="legal__updated">Last updated: December 2026</p>

          <div className="legal__content">
            <section className="legal__section">
              <h2>1. Acceptance of Terms</h2>
              <p>By accessing or using the website of the American Academy of Peptide Medicine ("AAPM"), including joining the announcement list for Heal From Within 2027, you agree to be bound by these Terms of Service. If you do not agree, please do not use this website.</p>
              <p>Registration for the conference is not open. When it opens, the terms that govern it will be added here.</p>
            </section>

            <section className="legal__section">
              <h2>2. Event Changes</h2>
              <p>AAPM reserves the right to modify the event program, speakers, schedule, or venue. AAPM is not responsible for travel or accommodation costs.</p>
            </section>

            <section className="legal__section">
              <h2>3. Code of Conduct</h2>
              <p>All attendees are expected to conduct themselves professionally and respectfully. AAPM reserves the right to remove any attendee who engages in disruptive, harassing, or inappropriate behavior.</p>
            </section>

            <section className="legal__section">
              <h2>4. Intellectual Property</h2>
              <p>All content presented at Heal From Within 2027, including presentations, materials, and recordings, is the intellectual property of AAPM and/or the respective speakers. Unauthorized recording, reproduction, or distribution is prohibited.</p>
            </section>

            <section className="legal__section">
              <h2>5. Photography and Recording</h2>
              <p>AAPM may photograph or record portions of the event for promotional and educational purposes. By attending, you consent to the use of your image or likeness in such materials.</p>
            </section>

            <section className="legal__section">
              <h2>6. Limitation of Liability</h2>
              <p>AAPM shall not be liable for any indirect, incidental, or consequential damages arising from your use of this website or your participation in the event. Our total liability shall not exceed the amount you have paid us in connection with the event.</p>
            </section>

            <section className="legal__section">
              <h2>7. Governing Law</h2>
              <p>These terms shall be governed by the laws of the District of Columbia, United States, without regard to conflict of law principles.</p>
            </section>

            <section className="legal__section">
              <h2>8. Contact</h2>
              <p>For questions regarding these terms, please write to us through <a href="/contact">the contact page</a>.</p>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
