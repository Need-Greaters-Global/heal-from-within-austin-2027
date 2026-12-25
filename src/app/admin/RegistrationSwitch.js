'use client'

import { useEffect, useState } from 'react'

// Opens and closes ticket sales. While something is still missing the button is
// off and the list says what; the server checks the same list again.
export default function RegistrationSwitch({ secret }) {
  const [state, setState] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/admin/registration-switch', { headers: { Authorization: `Bearer ${secret}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then(setState)
      .catch(() => setError('The switch could not be loaded. Reload the page to try again.'))
  }, [secret])

  async function change(open) {
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/admin/registration-switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}` },
        body: JSON.stringify({ open }),
      })
      const result = await response.json().catch(() => ({}))
      if (response.ok) setState(result)
      else setError(result.error || 'That could not be saved. Please try again.')
    } catch {
      setError('We could not reach the server. Please try again.')
    }
    setConfirming(false)
    setBusy(false)
  }

  const ready = state?.missing.length === 0

  return (
    <div className="admin__card" style={{ marginBottom: 24 }}>
      <h3 className="admin__card-title">
        {!state ? 'Registration' : state.open ? 'Registration is open' : 'Registration is closed'}
      </h3>

      {state && (
        <p>
          {state.open
            ? 'The site is selling tickets. The front page button goes to the registration page.'
            : 'The site is collecting the waitlist. Nobody can buy a ticket.'}
        </p>
      )}

      {state && !ready && (
        <>
          <p style={{ marginTop: 16 }}>Before it can open, these are still needed:</p>
          <ul style={{ margin: '8px 0 0 20px' }}>
            {state.missing.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </>
      )}

      {error && (
        <p className="admin__notice admin__notice--error" role="alert" style={{ marginTop: 16 }}>
          {error}
        </p>
      )}

      {state && (
        <div className="admin__actions" style={{ marginTop: 20 }}>
          {!confirming ? (
            <button
              className={`admin__action-btn ${state.open ? 'admin__action-btn--danger' : 'admin__action-btn--primary'}`}
              disabled={busy || (!state.open && !ready)}
              onClick={() => setConfirming(true)}
            >
              {state.open ? 'Close registration' : 'Open registration'}
            </button>
          ) : (
            <>
              <button
                className="admin__action-btn admin__action-btn--primary"
                disabled={busy}
                onClick={() => change(!state.open)}
              >
                {busy ? 'Saving...' : state.open ? 'Yes, go back to the waitlist' : 'Yes, start selling tickets'}
              </button>
              <button className="admin__action-btn" disabled={busy} onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
