'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { MERGE_TAGS } from '@/lib/emails/campaign'
import { unsubscribePrompt, UNSUBSCRIBE_SNIPPET } from '@/lib/emails/campaign-prompt'
import MailingListEditor from './MailingListEditor'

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
  // %SITE% becomes this dashboard's own origin when inserted — hardcoding a
  // domain is how the unsubscribe link once pointed at somebody else's site.
  { label: 'Button', html: '<p style="margin: 24px 0;"><a href="%SITE%/register" style="display: inline-block; background: #1A2B3C; color: #FFFFFF; text-decoration: none; padding: 14px 28px; font-size: 14px; font-weight: 600;">Register now</a></p>' },
  { label: 'Panel', html: '<div style="background: #F6F8FA; padding: 24px; margin: 0 0 24px;"><p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #7A8B9C; margin: 0 0 12px;">Details</p><p style="margin: 0;">Date, venue, anything worth setting apart.</p></div>' },
  { label: 'Bullets', html: '<ul style="margin: 0 0 16px; padding-left: 20px;">\n  <li>First point</li>\n  <li>Second point</li>\n</ul>' },
  { label: 'Divider', html: '<hr style="border: none; border-top: 1px solid #E2E8F0; margin: 32px 0;" />' },
  // The footer always carries an opt-out, but 11px grey at the very bottom is
  // easy to miss; a line in the body itself reads as an offer rather than
  // small print. {{unsubscribeUrl}} is resolved per recipient at send time, so
  // this is the same signed link the footer uses, not a second mechanism.
  { label: 'Opt-out line', html: UNSUBSCRIBE_SNIPPET },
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
  const [promptOpen, setPromptOpen] = useState(false)
  const [promptCopied, setPromptCopied] = useState(false)
  const [notice, setNotice] = useState(null)
  const [verification, setVerification] = useState(null)
  const bodyRef = useRef(null)

  const auth = { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' }

  const sent = draft.id && campaigns.find((c) => c.id === draft.id)?.status === 'sent'

  // The draft stores its audience as a comma-joined set of list ids. Reading it
  // back through `audiences` keeps the canonical order and quietly drops any id
  // the server no longer offers.
  const chosen = new Set(String(draft.audience || '').split(',').filter(Boolean))
  const selected = audiences.filter((a) => chosen.has(a.id))
  const audienceNames = (list) => list.map((a) => a.label.toLowerCase()).join(' + ')

  // For the list on the left, where a chip has room for two names at most.
  function audienceChip(value) {
    const ids = new Set(String(value || '').split(',').filter(Boolean))
    const names = audiences.filter((a) => ids.has(a.id)).map((a) => a.label)
    if (names.length === 0) return value
    return names.length > 2 ? `${names.length} lists` : names.join(' + ')
  }

  // Until the preview has run, the sum is the best available figure — it counts
  // anyone on two lists twice, so it is only ever an over-estimate, and the
  // server recounts before anything is sent.
  const estimate = selected.reduce((total, a) => total + a.count, 0)
  const recipientCount = preview?.recipientCount ?? estimate

  function setAudience(ids) {
    update('audience', audiences.filter((a) => ids.has(a.id)).map((a) => a.id).join(','))
    setSampleIndex(0)
  }

  function toggleAudience(id) {
    const next = new Set(chosen)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setAudience(next)
  }

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/campaigns', { headers: auth })
    const data = await res.json().catch(() => ({}))
    setCampaigns(data.campaigns || [])
    setAudiences(data.audiences || [])
  }, [secret])

  useEffect(() => { load() }, [load])

  // What is already known about the chosen lists' deliverability. Read-only and
  // free — running the check itself is the button below.
  const loadVerification = useCallback(async () => {
    if (!draft.audience) return setVerification(null)

    const res = await fetch(`/api/admin/campaigns/verify?audience=${encodeURIComponent(draft.audience)}`, { headers: auth })
    const data = await res.json().catch(() => null)
    setVerification(res.ok ? data : null)
  }, [draft.audience, secret])

  useEffect(() => { loadVerification() }, [loadVerification])

  // A few hundred mailboxes take longer to probe than one request may live, so
  // the server hands back a task id and this asks again until it is done.
  async function runVerification() {
    setBusy('verify')
    setNotice(null)

    let taskId = null
    for (let round = 0; round < 8; round++) {
      const res = await fetch('/api/admin/campaigns/verify', {
        method: 'POST',
        headers: auth,
        body: JSON.stringify({ audience: draft.audience, taskId }),
      })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setBusy('')
        return setNotice({ kind: 'error', text: data.error || 'The check could not be run.' })
      }

      if (data.summary) setVerification((current) => ({ ...current, ...data.summary }))
      if (data.run?.done) break

      taskId = data.run?.taskId
      if (!taskId) break
    }

    setBusy('')
    // Blocked addresses drop out of the lists, so the counts move too.
    await Promise.all([load(), loadVerification()])
    setNotice({ kind: 'ok', text: 'The list has been checked.' })
  }

  useEffect(() => {
    setTestEmail(localStorage.getItem('pepmed-campaign-test-email') || '')
  }, [])

  // Re-render the preview as the draft is typed, but not on every keystroke.
  useEffect(() => {
    if (!draft.subject.trim() && !draft.bodyHtml.trim()) {
      setPreview(null)
      return
    }

    // Superseded requests must not land. Counting a big list crosses to another
    // database and can take seconds, so a slow reply for an audience the
    // organiser has already changed could otherwise overwrite a newer count.
    let live = true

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
      if (live && data && !data.error) setPreview(data)
    }, 500)

    return () => { live = false; clearTimeout(timer) }
  }, [draft.subject, draft.bodyHtml, draft.preheader, draft.audience, sampleIndex, secret])

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
    setConfirming(false)
    setNotice(null)
  }

  function insertAtCursor(raw) {
    const text = raw.replaceAll('%SITE%', window.location.origin)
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

  // Clipboard access is refused outside a secure context and when the tab is
  // not focused; falling back to opening the panel means the note is still
  // reachable by hand instead of the button doing nothing at all.
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(unsubscribePrompt())
      setPromptCopied(true)
      setTimeout(() => setPromptCopied(false), 2000)
    } catch {
      setPromptOpen(true)
      setNotice({ kind: 'error', text: 'Could not reach the clipboard — the note is shown below, select and copy it.' })
    }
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
                    {c.status === 'sent' ? `${c.sentCount} sent` : audienceChip(c.audience)}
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

        <div className="admin__field">
          <span>Audience</span>

          <div className="admin__audience">
            {audiences.map((a) => (
              <label
                key={a.id}
                className={`admin__audience-row ${chosen.has(a.id) ? 'admin__audience-row--on' : ''}`}
                title={a.unavailable || a.description}
              >
                <input
                  type="checkbox"
                  checked={chosen.has(a.id)}
                  disabled={sent || Boolean(a.unavailable)}
                  onChange={() => toggleAudience(a.id)}
                />
                <span className="admin__audience-label">
                  {a.label}
                  <em>{a.unavailable || a.description}</em>
                </span>
                <span className="admin__audience-count">{a.unavailable ? '—' : a.count}</span>
              </label>
            ))}
          </div>

          <div className="admin__audience-actions">
            <button
              type="button"
              className="admin__status-btn"
              disabled={sent}
              onClick={() => setAudience(new Set(audiences.filter((a) => !a.unavailable).map((a) => a.id)))}
            >
              All lists
            </button>
            <button
              type="button"
              className="admin__status-btn"
              disabled={sent || selected.length === 0}
              onClick={() => setAudience(new Set())}
            >
              None
            </button>
            <span className="admin__field-note">
              {selected.length === 0
                ? 'Pick at least one list.'
                : `${audienceNames(selected)} — ${recipientCount} recipient${recipientCount === 1 ? '' : 's'} after duplicates and opt-outs.`}
            </span>
          </div>

          <MailingListEditor secret={secret} disabled={sent} onChange={load} />

          {selected.length > 0 && <VerificationStrip summary={verification} busy={busy === 'verify'} onRun={runVerification} disabled={sent} />}
        </div>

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
              {/* Most bodies are drafted somewhere else and pasted in here.
                  This is the one thing that other model cannot work out on its
                  own: the opt-out link is a merge tag, signed per recipient,
                  and not an address for it to invent. Paste it onto the end of
                  whatever prompt is being used over there. */}
              <button type="button" className="admin__chip admin__chip--accent" onClick={copyPrompt}>
                {promptCopied ? 'Copied' : 'Copy unsubscribe prompt'}
              </button>
              <button type="button" className="admin__chip" onClick={() => setPromptOpen((open) => !open)}>
                {promptOpen ? 'Hide it' : 'Read it'}
              </button>
            </div>
          )}

          {promptOpen && !sent && (
            <pre className="admin__prompt">{unsubscribePrompt()}</pre>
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
                {draft.id && recipientCount === 0 && (
                  <span className="admin__field-note">
                    {selected.length === 0 ? 'No list is selected.' : 'Those lists are empty.'}
                  </span>
                )}
              </div>
            ) : (
              <div className="admin__campaign-confirm">
                <p>
                  This goes to <strong>{recipientCount}</strong> real people on {audienceNames(selected)} and cannot
                  be recalled. Type <code>SEND</code> to confirm.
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

// What is known about the chosen lists' deliverability, and the button to find
// out. Kept beside the audience rather than near the send button on purpose:
// checking is what you do while picking who to write to, not at the moment of
// committing.
function VerificationStrip({ summary, busy, onRun, disabled }) {
  if (!summary) return null

  if (!summary.configured) {
    return (
      <span className="admin__field-note">
        Address checking is off — set REOON_API_KEY to find dead addresses before a send finds them for you.
      </span>
    )
  }

  const { total, verified, unverified, blocked, risky, credits } = summary

  const state = unverified === 0
    ? `All ${total} addresses checked.`
    : verified === 0
      ? `None of the ${total} addresses have been checked yet.`
      : `${verified} of ${total} checked.`

  return (
    <div className="admin__verify">
      <div className="admin__verify-text">
        <span>{state}</span>
        {blocked > 0 && (
          <span className="admin__verify-bad">
            {blocked} undeliverable — skipped, and already out of the count above.
          </span>
        )}
        {risky > 0 && (
          <span className="admin__verify-warn">
            {risky} worth a look (catch-all, shared mailbox, or no answer) — these are still sent.
          </span>
        )}
        {credits && (
          <span className="admin__muted">{credits.instant.toLocaleString()} credits left</span>
        )}
      </div>

      <button
        type="button"
        className="admin__status-btn"
        onClick={onRun}
        disabled={busy || disabled || unverified === 0}
      >
        {busy ? 'Checking…' : unverified === 0 ? 'Nothing to check' : `Check ${unverified} address${unverified === 1 ? '' : 'es'}`}
      </button>
    </div>
  )
}
