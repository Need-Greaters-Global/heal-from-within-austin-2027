import Script from 'next/script'

// Google Analytics 4.
//
// The measurement id lives in the environment rather than in this file so that
// preview deployments and local development do not report into the production
// property. Unset means no tag renders at all, which is the same "leave it out
// and the feature is simply absent" pattern the Reoon and pepmed.org
// integrations already use.
//
// Consent Mode v2 is not optional here. The cookie banner offers a Reject
// button and an Analytics toggle, so the tag has to actually honour them;
// firing unconditionally would make both controls decoration and would
// contradict the privacy policy. Loading with every storage type denied means a
// visitor who has not opted in sends cookieless pings only, and the banner's
// `consent update` is what unlocks the rest. A returning visitor's stored
// choice is replayed here, before `config`, so their answer survives a reload.
//
// Order matters and is guaranteed by the queue, not by load timing: gtag.js
// drains `dataLayer` from the start, so `consent default` is always processed
// before `config` even though the library loads asynchronously afterwards.

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

// Mirrors the shape CookieConsent writes to localStorage.
const CONSENT_KEY = 'aapm-cookie-consent'

function bootstrap(id) {
  return `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied'
});
try {
  var saved = JSON.parse(window.localStorage.getItem('${CONSENT_KEY}') || 'null');
  if (saved) {
    gtag('consent', 'update', {
      analytics_storage: saved.analytics ? 'granted' : 'denied',
      ad_storage: saved.marketing ? 'granted' : 'denied',
      ad_user_data: saved.marketing ? 'granted' : 'denied',
      ad_personalization: saved.marketing ? 'granted' : 'denied'
    });
  }
} catch (e) {
  // A blocked or unavailable localStorage just means we stay on the denied
  // default, which is the safe direction to fail in.
}
gtag('js', new Date());
gtag('config', '${id}');
`
}

export default function GoogleAnalytics() {
  if (!GA_ID) return null

  return (
    <>
      <Script
        id="ga-consent-bootstrap"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: bootstrap(GA_ID) }}
      />
      <Script
        id="ga-loader"
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
      />
    </>
  )
}
