import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import './ivim.css'

// IVIM Health's branded landing page — Sara's Aug 27 ask: "a special
// invitation URL" carrying IVIM's logo and the "Official Telehealth Partner"
// wording, without that designation showing up where other telehealth
// sponsors would see it and feel slighted. "Official Telehealth Partner" is
// the exact phrase from that call's recorded decision.
//
// Deliberately not on the /invite/[path] system: that path is a legally
// scoped, capped-comp mechanism built for Hill staff who cannot pay or accept
// a discount (see src/lib/invite-link.js). This page is pure brand placement
// — it grants no comp and touches no invite-code data — so it stays a plain
// static route and sends people through the normal /register flow.
//
// DRAFT: copy here is a starting point for Sara to review/edit before it goes
// out to IVIM, per the user's Aug 28 request.
export const metadata = {
  title: 'IVIM Health | PepMed 2026',
  description: 'IVIM Health is the Official Telehealth Partner of PepMed 2026 — the Regenerative Health World Congress.',
  // Not part of site navigation or sponsor listings — only reachable by the
  // direct link Sara sends to IVIM.
  robots: { index: false, follow: false, nocache: true },
}

export default function IvimPartnerPage() {
  return (
    <>
      <Navbar dark={false} />

      <header className="iv-hero">
        <div className="iv-hero__inner">
          <span className="iv-hero__label">PepMed 2026 &middot; September 17&ndash;18 &middot; Washington, DC</span>
          <img
            className="iv-hero__logo"
            src="/images/sponsors/ivim-full.svg"
            alt="IVIM Health"
          />
          <p className="iv-hero__title">Official Telehealth Partner</p>
        </div>
      </header>

      <section className="iv-main">
        <div className="iv-main__inner">
          <p className="iv-main__text">
            PepMed 2026 — the Regenerative Health World Congress — is proud to welcome
            IVIM Health as our Official Telehealth Partner. Join physicians, researchers,
            and policymakers shaping the future of peptide medicine this September in
            Washington, DC.
          </p>
          <a href="/register" className="iv-main__cta">
            Register for PepMed 2026
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </section>

      <Footer />
    </>
  )
}
