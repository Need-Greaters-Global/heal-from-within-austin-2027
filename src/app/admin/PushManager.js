'use client'

import { useCallback, useEffect, useState } from 'react'

const EMPTY_DRAFT = { title: '', body: '' }

// Composes conference-app push notifications. Everything goes through the
// app-announcements proxy route: the same message hits every registered
// phone as a push and the app's Home screen announcements feed.
export default function PushManager({ secret }) {
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [announcements, setAnnouncements] = useState(null)
  const [listError, setListError] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)
  const [configured, setConfigured] = useState(true)

  const load = useCallback(async () => {
    setListError('')
    try {
      const res = await fetch('/api/admin/app-announcements', {
        headers: { Authorization: `Bearer ${secret}` },
      })
      if (!res.ok) throw new Error(`app-announcements GET ${res.status}`)
      const json = await res.json()
      setAnnouncements(json.announcements)
      if (json.configured === false) setConfigured(false)
    } catch (err) {
      console.error(err)
      setAnnouncements([])
      setListError('Could not load past announcements.')
    }
  }, [secret])

  useEffect(() => {
    load()
  }, [load])

  const ready = draft.title.trim() && draft.body.trim()

  async function send() {
    setSending(true)
    setConfirming(false)
    setNotice('')
    setError('')

    try {
      const res = await fetch('/api/admin/app-announcements', {
        method: 'POST',
        headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })
      const json = await res.json().catch(() => ({}))

      if (!res.ok) {
        setError(json.error || 'Could not send the announcement.')
        // The app may have sent it anyway — refresh so the operator can see
        // whether it landed before deciding to retry.
        load()
        return
      }

      const push = json.push || {}
      setNotice(
        push.error
          ? 'Published — push delivery failed, but the announcement is live on the app’s Home screen.'
          : `Published — pushed to ${push.sent ?? 0} device(s)${push.pruned ? `, removed ${push.pruned} stale device(s)` : ''}.`,
      )
      setDraft(EMPTY_DRAFT)
      load()
    } catch {
      setError('Could not reach the server — the announcement may not have been sent. Check the list below before retrying.')
      load()
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="admin__grid">
      <div className="admin__card">
        <h3 className="admin__card-title">Send app notification</h3>
        <p className="admin__card-note">
          Goes instantly to every phone with the conference app as a push
          notification, and stays on the app’s Home screen feed.
        </p>
        <label className="admin__field">
          <span>Title</span>
          <input
            className="admin__input"
            maxLength={120}
            value={draft.title}
            placeholder="Lunch is served"
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </label>
        <label className="admin__field">
          <span>Message</span>
          <textarea
            className="admin__email-textarea"
            rows={4}
            maxLength={1000}
            value={draft.body}
            placeholder="Buffet is open in the East Hall until 1:30 PM."
            onChange={(e) => setDraft({ ...draft, body: e.target.value })}
          />
        </label>
        {!configured && (
          <p className="admin__invite-warning" role="alert">
            CONFERENCE_STAFF_KEY is not set on this deployment — sending is
            disabled until it is configured.
          </p>
        )}
        {confirming ? (
          <div className="admin__actions">
            <button
              className="admin__action-btn admin__action-btn--primary"
              disabled={!ready}
              onClick={send}
            >
              Yes, send to everyone
            </button>
            <button className="admin__action-btn" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <div className="admin__actions">
            <button
              className="admin__action-btn admin__action-btn--primary"
              disabled={!ready || sending || !configured}
              onClick={() => setConfirming(true)}
            >
              {sending ? 'Sending…' : 'Send notification'}
            </button>
          </div>
        )}
        {notice && <p className="admin__card-note" role="status">{notice}</p>}
        {error && <p className="admin__invite-warning" role="alert">{error}</p>}
      </div>

      <div className="admin__card">
        <h3 className="admin__card-title">
          Sent so far {announcements ? `(${announcements.length})` : ''}
        </h3>
        {listError && <p className="admin__empty">{listError}</p>}
        {announcements && announcements.length === 0 && !listError && (
          <p className="admin__empty">Nothing sent yet</p>
        )}
        {announcements && announcements.length > 0 && (
          <div className="admin__sponsor-list">
            {announcements.map((a) => (
              <div key={a.id} className="admin__sponsor-row">
                <div className="admin__sponsor-row-main">
                  <strong>{a.title}</strong>
                  <span>{a.body}</span>
                </div>
                <div className="admin__sponsor-row-meta">
                  {new Date(a.sentAt).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                    timeZone: 'America/New_York',
                  })}{' '}
                  ET
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
