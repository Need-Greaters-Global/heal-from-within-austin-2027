'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'

function ThankYouContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const [confirmed, setConfirmed] = useState(false)

  useEffect(() => {
    if (!sessionId || confirmed) return

    fetch('/api/sponsors/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    })
      .then(() => setConfirmed(true))
      .catch(() => setConfirmed(true))
  }, [sessionId, confirmed])

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      gap: '20px',
    }}>
      <svg viewBox="0 0 50 50" width="64" height="64">
        <circle cx="25" cy="25" r="22" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
        <path d="M15 26l7 7 13-14" fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      <h1 style={{
        fontFamily: 'var(--font-body)',
        fontWeight: 800,
        fontSize: '2rem',
        letterSpacing: '-0.03em',
        textTransform: 'uppercase',
        color: 'var(--color-black)',
      }}>
        THANK YOU FOR YOUR SPONSORSHIP
      </h1>

      <p style={{
        fontSize: '0.95rem',
        color: 'var(--color-text-secondary)',
        maxWidth: '460px',
        lineHeight: 1.7,
      }}>
        Your payment has been received. Our team will be in touch shortly
        with next steps, including logo submission, booth details, and event logistics.
      </p>

      <p style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '0.75rem',
        color: 'var(--color-text-light)',
        letterSpacing: '0.05em',
      }}>
        AAPM Congress 2026 · September 17–18 · Washington, DC
      </p>

      <a href="/" style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '0.8rem',
        fontWeight: 500,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--color-primary)',
        marginTop: '8px',
      }}>
        Back to Home
      </a>
    </div>
  )
}

export default function SponsorThankYou() {
  return (
    <>
      <Navbar dark={false} />
      <div style={{
        minHeight: '70vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'calc(var(--header-height) + 40px) 48px 80px',
      }}>
        <Suspense fallback={<p>Loading...</p>}>
          <ThankYouContent />
        </Suspense>
      </div>
      <Footer />
    </>
  )
}
