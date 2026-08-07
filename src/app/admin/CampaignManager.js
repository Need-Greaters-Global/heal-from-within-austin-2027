'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { MERGE_TAGS } from '@/lib/emails/campaign'

// Writing and sending a campaign.
//
// The preview on the right is not a mock-up: it is the finished message,
// rendered by the same server code that will do the sending, against a real
// person from the chosen list. What is on screen is what arrives.

const EMPTY_DRAFT = {
  id: null,
  name: '',
  subject: '',
  preheader: '',
  bodyHtml: '',
  audience: 'registrants',
}

const SNIPPETS = [
  { label: 'Heading', html: '<h2 style="font-size: 20px; font-weight: 700; margin: 32px 0 12px;">Heading</h2>' },
  { label: 'Paragraph', html: '<p style="margin: 0 0 16px;">Your text here.</p>' },
  { label: 'Button', html: '<p style="margin: 24px 0;"><a href="https://pepmed.org/register" style="display: inline-block; background: #1A2B3C; color: #FFFFFF; text-decoration: none; padding: 14px 28px; font-size: 14px; font-weight: 600;">Register now</a></p>' },
  { label: 'Panel', html: '<div style="background: #F6F8FA; padding: 24px; margin: 0 0 24px;"><p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #7A8B9C; margin: 0 0 12px;">Details</p><p style="margin: 0;">Date, venue, anything worth setting apart.</p></div>' },
  { label: 'Bullets', html: '<ul style="margin: 0 0 16px; padding-left: 20px;">\n  <li>First point</li>\n  <li>Second point</li>\n</ul>' },
  { label: 'Divider', html: '<hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0;" />' },
]

const STATUS_KIND = { draft: 'new', sending: 'pending', sent: 'paid', failed: 'revoked' }

export default function CampaignManager({ secret }) {
  const [campaigns, setCampaigns] = useState([])
  const [audiences, setAudiences] = useState([])
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [preview, setPreview] = useState(null)
  const [sampleIndex, setSampleIndex] = useState(0)
  const [view, setView] = useState('html')
  const [width, setWidth] = useState('desktop')
  const [testEmail, setTestEmail] = useState('')
  const [confirmText, setConfirmText] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState(null)
  const bodyRef = useRef(null)

  const auth = { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' }

  const sent = draft.id && campaigns.find((c) => c.id === draft.id)?.status === 'sent'
  const audience = audiences.find((a) => a.id === draft.audience)
  const recipientCount = preview?.recipientCount ?? audience?.count ?? 0

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/campaigns', { headers: auth })
    const data = await res.json().catch(() => ({}))
    setCampaigns(data.campaigns || [])
    setAudiences(data.audiences || [])
  }, [secret])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    setTestEmail(localStorage.getItem('pepmed-campaign-test-email') || '')
  }, [])

  // Re-render the preview as the draft is typed, but not on every keystroke.
  useEffect(() => {
    if (!draft.subject.trim() && !draft.bodyHtml.trim()) {
      setPreview(null)
      return
    }

    const timer = setTimeout(async () => {
      const res = await fetch('/api/admin/campaigns/preview', {
        method: 'POST',
        headers: auth,
        body: JSON.stringify({
          subject: draft.subject,
          bodyHtml: draft.bodyHtml,
          preheader: draft.preheader,
          audience: draft.audience,
          recipientIndex: sampleIndex,
        }),
      })
      const data = await res.json().catch(() => null)
      if (data && !data.error) setPreview(data)
    }, 500)

    return () => clearTimeout(timer)
  }, [draft.subject, draft.bodyHtml, draft.preheader, draft.audience, sampleIndex, secret])

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
    setConfirming(false)
    setNotice(null)
  }

  function insertAtCursor(text) {
    const field = bodyRef.current
    if (!field) return update('bodyHtml', draft.bodyHtml + text)

    const { selectionStart: start, selectionEnd: end } = field
    const next = draft.bodyHtml.slice(0, start) + text + draft.bodyHtml.slice(end)
    update('bodyHtml', next)

    requestAnimationFrame(() => {
      field.focus()
      field.setSelectionRange(start + text.length, start + text.length)
    })
  }

  async function save() {
    setBusy('save')
    setNotice(null)

    const res = await fetch('/api/admin/campaigns', {
      method: draft.id ? 'PATCH' : 'POST',
      headers: auth,
      body: JSON.stringify(draft),
    })
    const data = await res.json().catch(() => ({}))
    setBusy('')

    if (!res.ok) return setNotice({ kind: 'error', text: data.error || 'Could not save the draft.' })

    setDraft((current) => ({ ...current, id: data.campaign.id }))
    setNotice({ kind: 'ok', text: 'Draft saved.' })
    await load()
  }

  async function remove(id) {
    setBusy('delete')
    const res = await fetch(`/api/admin/campaigns?id=${id}`, { method: 'DELETE', headers: auth })
    const data = await res.json().catch(() => ({}))
    setBusy('')

    if (!res.ok) return setNotice({ kind: 'error', text: data.error || 'Could not delete.' })

    if (draft.id === id) setDraft(EMPTY_DRAFT)
    await load()
  }

  async function sendTest() {
    setBusy('test')
    setNotice(null)
    localStorage.setItem('pepmed-campaign-test-email', testEmail.trim())

    const res = await fetch('/api/admin/campaigns/send', {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ mode: 'test', testEmail, ...draft }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy('')

    setNotice(res.ok
      ? {
          kind: 'ok',
          text: `Test sent to ${data.sentTo}${data.usedSampleData ? ' (the list is empty, so it used sample data)' : `, rendered for ${data.renderedFor}`}.`,
        }
      : { kind: 'error', text: data.error || 'The test could not be sent.' })
  }

  async function sendLive() {
    setBusy('send')
    setNotice(null)

    const res = await fetch('/api/admin/campaigns/send', {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({ mode: 'live', id: draft.id, confirm: recipientCount }),
    })
    const data = await res.json().catch(() => ({}))
    setBusy('')
    setConfirming(false)
    setConfirmText('')

    if (!res.ok) return setNotice({ kind: 'error', text: data.error || 'The send failed.' })

    setNotice({
      kind: 'ok',
      text: `Sent to ${data.sent} recipient${data.sent === 1 ? '' : 's'}${data.failed ? ` — ${data.failed} failed: ${data.lastError}` : '.'}`,
    })
    await load()
  }

  return (
    <div className="admin__campaign">
      <div className="admin__card admin__campaign-list">
        <div className="admin__card-header">
          <h3 className="admin__card-title">Campaigns ({campaigns.length})</h3>
          <button className="admin__export" onClick={() => { setDraft(EMPTY_DRAFT); setPreview(null); setNotice(null) }}>
            New campaign
          </button>
        </div>

        {campaigns.length === 0 ? (
          <p className="admin__empty">Nothing written yet</p>
        ) : (
          <div className="admin__sponsor-list">
            {campaigns.map((c) => (
              <div
                key={c.id}
                className={`admin__sponsor-row ${draft.id === c.id ? 'admin__sponsor-row--active' : ''}`}
                onClick={() => { setDraft({ ...EMPTY_DRAFT, ...c, preheader: c.preheader || '' }); setSampleIndex(0); setNotice(null) }}
              >
                <div className="admin__sponsor-row-main">
                  <strong>{c.name}</strong>
                  <span>{c.subject}</span>
                </div>
                <div className="admin__sponsor-row-meta">
                  <span className={`admin__status admin__status--${STATUS_KIND[c.status] || 'new'}`}>{c.status}</span>
                  <span className="admin__sponsor-tier">
                    {c.status === 'sent' ? `${c.sentCount} sent` : c.audience}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="admin__card admin__campaign-compose">
        <h3 className="admin__card-title">{draft.id ? 'Edit campaign' : 'New campaign'}</h3>

        {sent && (
          <p className="admin__invite-warning">
            This campaign went out to {campaigns.find((c) => c.id === draft.id)?.sentCount} recipients and is kept
            as the record of what was sent. Use Duplicate to write a new one from it.
          </p>
        )}

        <label className="admin__field">
          <span>Internal name</span>
          <input
            className="admin__input"
            placeholder="Programme announcement — August"
            value={draft.name}
            disabled={sent}
            onChange={(e) => update('name', e.target.value)}
          />
        </label>

        <label className="admin__field">
          <span>Audience</span>
          <select
            className="admin__input"
            value={draft.audience}
            disabled={sent}
            onChange={(e) => { update('audience', e.target.value); setSampleIndex(0) }}
          >
            {audiences.map((a) => (
              <option key={a.id} value={a.id}>{a.label} — {a.count}</option>
            ))}
          </select>
          {audience && <span className="admin__field-note">{audience.description}</span>}
        </label>

        <label className="admin__field">
          <span>Subject</span>
          <input
            className="admin__input"
            placeholder="The PepMed 2026 programme is live"
            value={draft.subject}
            disabled={sent}
            onChange={(e) => update('subject', e.target.value)}
          />
        </label>

        <label className="admin__field">
          <span>Preview line</span>
          <input
            className="admin__input"
            placeholder="Shown next to the subject in the inbox"
            value={draft.preheader}
            disabled={sent}
            onChange={(e) => update('preheader', e.target.value)}
          />
        </label>

        <div className="admin__field">
          <span>Body — HTML</span>
          {!sent && (
            <div className="admin__chip-row">
              {SNIPPETS.map((s) => (
                <button key={s.label} type="button" className="admin__chip" onClick={() => insertAtCursor(`\n${s.html}\n`)}>
                  {s.label}
                </button>
              ))}
            </div>
          )}
          <textarea
            ref={bodyRef}
            className="admin__email-textarea admin__campaign-body"
            rows={16}
            placeholder={'<p>Dear {{firstName}},</p>\n\nPlain paragraphs work too — write without tags and blank lines become paragraphs.'}
            value={draft.bodyHtml}
            disabled={sent}
            onChange={(e) => update('bodyHtml', e.target.value)}
          />
          {!sent && (
            <div className="admin__chip-row">
              {MERGE_TAGS.map((t) => (
                <button key={t.tag} type="button" className="admin__chip" title={t.description} onClick={() => insertAtCursor(t.tag)}>
                  {t.tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {notice && (
          <p className={`admin__notice admin__notice--${notice.kind}`}>{notice.text}</p>
        )}

        {!sent && (
          <div className="admin__campaign-actions">
            <button className="admin__action-btn" onClick={save} disabled={busy === 'save'}>
              {busy === 'save' ? 'Saving…' : draft.id ? 'Save changes' : 'Save draft'}
            </button>

            <div className="admin__campaign-test">
              <input
                className="admin__input"
                type="email"
                placeholder="you@example.com"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
              />
              <button
                className="admin__action-btn"
                onClick={sendTest}
                disabled={busy === 'test' || !testEmail.includes('@') || !draft.bodyHtml.trim()}
              >
                {busy === 'test' ? 'Sending…' : 'Send test to me'}
              </button>
            </div>

            {!confirming ? (
              <div className="admin__field">
                <button
                  className="admin__action-btn admin__action-btn--primary"
                  onClick={() => { setConfirming(true); setConfirmText('') }}
                  disabled={!draft.id || recipientCount === 0}
                >
                  Send to {recipientCount} recipient{recipientCount === 1 ? '' : 's'}
                </button>
                {!draft.id && <span className="admin__field-note">Save the draft before it can be sent.</span>}
                {draft.id && recipientCount === 0 && <span className="admin__field-note">That audience is empty.</span>}
              </div>
            ) : (
              <div className="admin__campaign-confirm">
                <p>
                  This goes to <strong>{recipientCount}</strong> real {audience?.label.toLowerCase()} and cannot be
                  recalled. Type <code>SEND</code> to confirm.
                </p>
                <div className="admin__campaign-test">
                  <input
                    className="admin__input"
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value.toUpperCase())}
                    placeholder="SEND"
                  />
                  <button
                    className="admin__action-btn admin__action-btn--danger"
                    onClick={sendLive}
                    disabled={confirmText !== 'SEND' || busy === 'send'}
                  >
                    {busy === 'send' ? 'Sending…' : 'Send now'}
                  </button>
                  <button className="admin__action-btn" onClick={() => setConfirming(false)}>Cancel</button>
                </div>
              </div>
            )}

            {draft.id && (
              <button className="admin__action-btn admin__action-btn--danger" onClick={() => remove(draft.id)} disabled={busy === 'delete'}>
                {busy === 'delete' ? 'Deleting…' : 'Delete draft'}
              </button>
            )}
          </div>
        )}

        {sent && (
          <div className="admin__campaign-actions">
            <button
              className="admin__action-btn admin__action-btn--primary"
              onClick={() => setDraft({ ...draft, id: null, name: `${draft.name} (copy)` })}
            >
              Duplicate as new draft
            </button>
          </div>
        )}
      </div>

      <div className="admin__card admin__campaign-preview">
        <div className="admin__card-header">
          <h3 className="admin__card-title">Preview</h3>
          <div className="admin__chip-row">
            <button className={`admin__chip ${view === 'html' ? 'admin__chip--on' : ''}`} onClick={() => setView('html')}>HTML</button>
            <button className={`admin__chip ${view === 'text' ? 'admin__chip--on' : ''}`} onClick={() => setView('text')}>Plain text</button>
            <button className={`admin__chip ${width === 'desktop' ? 'admin__chip--on' : ''}`} onClick={() => setWidth('desktop')}>Desktop</button>
            <button className={`admin__chip ${width === 'mobile' ? 'admin__chip--on' : ''}`} onClick={() => setWidth('mobile')}>Mobile</button>
          </div>
        </div>

        {!preview ? (
          <p className="admin__empty">Write a subject and body to see the draft</p>
        ) : (
          <>
            <div className="admin__campaign-headers">
              <p className="admin__email-preview-meta">From: PepMed 2026 &lt;noreply@pepmed.org&gt;</p>
              <p className="admin__email-preview-meta">
                To: {preview.recipient.email}
                {!preview.isRealRecipient && ' (sample — this list is empty)'}
              </p>
              <p className="admin__email-preview-meta">Subject: {preview.subject || '(no subject)'}</p>
              {preview.samples.length > 1 && (
                <div className="admin__chip-row">
                  {preview.samples.map((s, i) => (
                    <button
                      key={s.email}
                      className={`admin__chip ${i === sampleIndex ? 'admin__chip--on' : ''}`}
                      onClick={() => setSampleIndex(i)}
                    >
                      {s.firstName || s.email}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {view === 'html' ? (
              <iframe
                className={`admin__campaign-frame admin__campaign-frame--${width}`}
                title="Campaign preview"
                sandbox=""
                srcDoc={preview.html}
              />
            ) : (
              <pre className="admin__campaign-text">{preview.text}</pre>
            )}
          </>
        )}
      </div>
    </div>
  )
}
