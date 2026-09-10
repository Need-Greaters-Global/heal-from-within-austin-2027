import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import '../../terms/legal.css'

// The privacy policy the PepCheck App Store listing points at. The app itself
// has no web presence beyond /pepcheck, so the policy lives here next to it.
// Keep it in step with what the app actually does: it grades a peptide's
// source from the user's answers, never tests the vial, and works signed out.
const CONTACT = 'conference@pepmed.org'

export default function PepCheckPrivacyPage() {
  return (
    <>
      <Navbar dark={false} />

      <div className="legal">
        <div className="legal__inner">
          <h1 className="legal__title">PepCheck Privacy Policy</h1>
          <p className="legal__updated">Last updated: September 2026</p>

          <div className="legal__content">
            <section className="legal__section">
              <h2>1. Who We Are</h2>
              <p>
                PepCheck is an iPhone app published by the American Academy of Peptide Medicine (AAPM). It grades
                how trustworthy a peptide&apos;s source is and how much clinical oversight stands behind it, based
                on where the peptide came from and your answers. It does not test what is inside a vial, and it
                does not give medical advice. This policy explains what the app collects, why, and how you can
                delete it.
              </p>
            </section>

            <section className="legal__section">
              <h2>2. Using PepCheck Without an Account</h2>
              <p>You can check a peptide without signing in. For each check we store:</p>
              <ul>
                <li>The peptide name and, if you entered one, the lot number</li>
                <li>Your answers to the questionnaire (where you got it, whether a licensed provider evaluated you, and so on)</li>
                <li>The dispensing pharmacy or facility you selected from our registry, if any</li>
                <li>The resulting grade and the date of the check</li>
              </ul>
              <p>
                Anonymous checks are stored without any name, email address, device identifier, or other
                information that identifies you. The app also keeps your last twenty checks on your phone so you
                can reopen them; that list never leaves the device unless you sign in and claim a check.
              </p>
            </section>

            <section className="legal__section">
              <h2>3. Signing In</h2>
              <p>
                Signing in is optional. It lets your checks follow you to a new phone and lets you upload a
                certificate of analysis. When you sign in we collect:
              </p>
              <ul>
                <li><strong>Email address.</strong> Sign-in is passwordless: a one-time code is sent to your email address. No password is stored. Sign-in accounts are managed by our authentication provider, Clerk.</li>
                <li><strong>Account identifier.</strong> A random identifier that links your checks and uploads to your account.</li>
                <li><strong>Consent records.</strong> The version of the in-app terms you accepted and when.</li>
              </ul>
              <p>Checks you make while signed in, or claim after signing in, are linked to your account.</p>
            </section>

            <section className="legal__section">
              <h2>4. Certificates of Analysis</h2>
              <p>
                If you upload a certificate of analysis for a lot, the PDF or photo is stored privately on our
                servers and read by a human reviewer, who can only ever raise the grade of the check it belongs
                to. Certificates are linked to your account and to the check they were uploaded for. They are
                never shared with other users or with the facility named on them.
              </p>
            </section>

            <section className="legal__section">
              <h2>5. Camera</h2>
              <p>
                With your permission, the camera is used for two things: to read the code printed on a label
                (a GS1 DataMatrix or QR code) and to photograph a certificate of analysis. Label codes and label
                photos are read on your phone and are not uploaded. A certificate photo is uploaded only when
                you choose to submit it. The app never records video or audio.
              </p>
            </section>

            <section className="legal__section">
              <h2>6. What We Do Not Collect</h2>
              <p>
                PepCheck contains no advertising and no third-party analytics or tracking SDKs. It does not
                collect your location, contacts, health records, or payment information, and it does not sell
                or rent any data.
              </p>
            </section>

            <section className="legal__section">
              <h2>7. How We Use Your Information</h2>
              <ul>
                <li>To compute and explain a grade, and to show you your previous checks</li>
                <li>To review an uploaded certificate and update the grade it applies to</li>
                <li>To operate, secure, and improve the app, including rate limiting and abuse prevention</li>
                <li>To respond to you when you contact us</li>
              </ul>
              <p>
                In aggregate and without identifying anyone, checks may be used to study how peptides reach
                patients. No individual check or account is shared with third parties for their own purposes.
              </p>
            </section>

            <section className="legal__section">
              <h2>8. Service Providers</h2>
              <p>
                We rely on the following providers to run the app, each bound by its own privacy terms: Clerk
                (sign-in), Vercel (hosting and private file storage for certificates), and Neon (database).
                They process data on our behalf and only as needed to provide the service.
              </p>
            </section>

            <section className="legal__section">
              <h2>9. Sharing a Result</h2>
              <p>
                The &ldquo;Share this result&rdquo; button creates an image of your grade card and hands it to
                the iOS share sheet. Nothing is shared until you choose an app or a person to send it to.
              </p>
            </section>

            <section className="legal__section">
              <h2>10. Deleting Your Account and Data</h2>
              <p>
                Open the Account tab, sign in, and choose <em>Delete account</em>. This permanently removes your
                account, every check linked to it, and every certificate you uploaded. Checks you made without
                signing in hold no identifier and cannot be traced back to you; to clear the list on your phone,
                delete the app. You can also ask us to delete your data by writing to{' '}
                <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
              </p>
            </section>

            <section className="legal__section">
              <h2>11. Data Retention</h2>
              <p>
                Account data and linked checks are kept for as long as your account exists. Anonymous checks
                are kept without any identifier. Certificates are deleted with the account they belong to.
              </p>
            </section>

            <section className="legal__section">
              <h2>12. Children</h2>
              <p>PepCheck is not directed at children and is not intended for anyone under 18.</p>
            </section>

            <section className="legal__section">
              <h2>13. Changes to This Policy</h2>
              <p>
                We may update this policy from time to time. Changes are posted on this page with a new revision
                date, and a substantive change is shown again inside the app before you continue.
              </p>
            </section>

            <section className="legal__section">
              <h2>14. Contact</h2>
              <p>
                For privacy questions about PepCheck, contact the American Academy of Peptide Medicine at{' '}
                <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
              </p>
            </section>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
