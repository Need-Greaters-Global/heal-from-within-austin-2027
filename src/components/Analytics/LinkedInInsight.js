'use client'

import { useEffect, useState } from 'react'
import Script from 'next/script'

// LinkedIn Insight Tag.
//
// Added for the September 2026 Day Two ad buy, which was about to spend real
// money with no way to attribute a single registration to it. The tag does
// three jobs: it is the only source of conversion data inside Campaign
// Manager, it builds the website-retargeting audience, and it is the seed for
// lookalikes. None of those exist without it.
//
// The partner id lives in the environment for the same reason the GA4
// measurement id does: preview deployments share production's DATABASE_URL and
// live Stripe keys, and there is no appetite for them also polluting a live ad
// audience. Unset means no tag renders at all.
//
// CONSENT. This is an advertising tag, not an analytics one, so it rides the
// banner's *marketing* toggle and not the analytics one. GA4 can load
// immediately and stay cookieless under Consent Mode until the visitor
// answers; LinkedIn has no equivalent denied-by-default mode, so the only
// honest implementation is to not load the script at all until marketing
// consent is granted. That is why this is a client component with state rather
// than a pair of <Script> tags in the layout: there is a real "should this
// exist yet" question to answer on every render.
//
// Because it mounts late, `lintrk` may not exist when a conversion fires. The
// stub queue in the bootstrap below is LinkedIn's own answer to that and is
// drained when the library arrives, so a call made in the gap is not lost.

const PARTNER_ID = process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID

// Written by CookieConsent. Same key and shape as GoogleAnalytics reads.
const CONSENT_KEY = 'aapm-cookie-consent'

// CookieConsent broadcasts this whenever the visitor answers the banner, so a
// first-time visitor who accepts gets the tag on the same page view instead of
// on their next navigation. Without it, the tag would only ever appear for
// returning visitors and the audience would fill at a fraction of the rate.
export const CONSENT_EVENT = 'aapm-consent-change'

function hasMarketingConsent() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(CONSENT_KEY) || 'null')
    return Boolean(saved && saved.marketing)
  } catch {
    // A blocked or unavailable localStorage means we stay off, which is the
    // safe direction to fail in for an advertising tag.
    return false
  }
}

function bootstrap(id) {
  return `
window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
window._linkedin_data_partner_ids.push('${id}');
(function(l){
  if (!l){
    window.lintrk = function(a,b){window.lintrk.q.push([a,b])};
    window.lintrk.q = [];
  }
})(window.lintrk);
`
}

export default function LinkedInInsight() {
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    if (!PARTNER_ID) return

    setAllowed(hasMarketingConsent())

    const onChange = (e) => setAllowed(Boolean(e.detail && e.detail.marketing))
    window.addEventListener(CONSENT_EVENT, onChange)
    return () => window.removeEventListener(CONSENT_EVENT, onChange)
  }, [])

  if (!PARTNER_ID || !allowed) return null

  return (
    <>
      <Script
        id="li-insight-bootstrap"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: bootstrap(PARTNER_ID) }}
      />
      <Script
        id="li-insight-loader"
        strategy="afterInteractive"
        src="https://snap.licdn.com/li.lms-analytics/insight.min.js"
      />
      {/* LinkedIn's documented fallback for visitors running without
          JavaScript. It costs one request and is the only thing that records
          them at all. */}
      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: 'none' }}
          alt=""
          src={`https://px.ads.linkedin.com/collect/?pid=${PARTNER_ID}&fmt=gif`}
        />
      </noscript>
    </>
  )
}
