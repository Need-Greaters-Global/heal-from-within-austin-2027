'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { parseContacts, contactName } from '@/lib/mailing-contacts'

// The "Added by hand" list.
//
// Everyone else in a campaign's audience is there because of something they
// did. These are the people somebody decided should get the email: the press
// contact, the society president, the twenty names a board member sent over in
// the body of a message. Paste them in whatever shape they arrived in.
//
// The parse runs in the browser as you type, so the count on the button is what
// the server is about to save — a name that was misread is caught before it is
// stored, not after the campaign has gone out addressed to "Dear there".

const PLACEHOLDER = `Jane Doe <jane@example.com>, John Roe <john@example.org>
sara@example.com
Ali Cobanoglu, AAPM, ali@example.com`

export default function MailingListEditor({ secret, disabled, onChange }) {
  const [contacts, setContacts] = useState(null)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  const auth = { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' }

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/campaigns/contacts', { headers: auth })
    const data = await res.json().catch(() => ({}))
    setContacts(res.ok ? data.contacts || [] : [])
  }, [secret])

  useEffect(() => { load() }, [load])

  const parsed = useMemo(() => parseContacts(text), [text])

  function apply(data) {
    setContacts(data.contacts || [])
    onChange?.()
  }

  async function request(init, onOk) {
    setBusy(true)
    setNotice(null)

    const res = await fetch('/api/admin/campaigns/contacts', { headers: auth, ...init })
    const data = await res.json().catch(() => ({}))
    setBusy(false)

    if (!res.ok) {
      setNotice({ kind: 'error', text: data.error || 'That did not work.' })
      return null
    }

    apply(data)
    onOk?.(data)
    return data
  }

  async function add(event) {
    event.preventDefault()

    await request(
      { method: 'POST', body: JSON.stringify({ text, note }) },
      (data) => {
        setText('')
        setNote('')
        const parts = [
          data.added ? `${data.added} added` : '',
          data.updated ? `${data.updated} already on the list, details updated` : '',
          data.unreadable?.length ? `${data.unreadable.length} line${data.unreadable.length === 1 ? '' : 's'} could not be read` : '',
          data.skipped ? `${data.skipped} will still be skipped — opted out or undeliverable` : '',
        ].filter(Boolean)
        setNotice({ kind: data.unreadable?.length || data.skipped ? 'warn' : 'ok', text: `${parts.join(' · ')}.` })
      }
    )
  }

  const saveEdit = () =>
    request(
      { method: 'PATCH', body: JSON.stringify(editing) },
      () => { setEditing(null); setNotice({ kind: 'ok', text: 'Name updated.' }) }
    )

  // DELETE carries its subject in the query string, so it does not go through
  // the shared helper.
  async function removeContact(email) {
    setBusy(true)
    setNotice(null)

    const res = await fetch(`/api/admin/campaigns/contacts?email=${encodeURIComponent(email)}`, {
      method: 'DELETE',
      headers: auth,
    })
    const data = await res.json().catch(() => ({}))
    setBusy(false)

    if (!res.ok) return setNotice({ kind: 'error', text: data.error || 'That did not work.' })

    apply(data)
    setNotice({ kind: 'ok', text: `${email} taken off the list.` })
  }

  const count = contacts?.length ?? 0

  return (
    <div className="admin__manual">
      <button type="button" className="admin__status-btn" onClick={() => setOpen(!open)}>
        {open ? 'Hide the hand-entered list' : `Add people by hand${count ? ` (${count} on the list)` : ''}`}
      </button>

      {open && (
        <div className="admin__manual-panel">
          <form onSubmit={add}>
            <textarea
              className="admin__input admin__manual-box"
              rows={5}
              placeholder={PLACEHOLDER}
              value={text}
              disabled={disabled || busy}
              onChange={(e) => setText(e.target.value)}
            />

            <div className="admin__manual-actions">
              <input
                className="admin__input admin__manual-note"
                placeholder="Note — where this list came from (optional)"
                value={note}
                disabled={disabled || busy}
                onChange={(e) => setNote(e.target.value)}
              />
              <button
                className="admin__invite-create"
                type="submit"
                disabled={disabled || busy || parsed.people.length === 0}
              >
                {parsed.people.length === 0
                  ? 'Paste names and addresses'
                  : `Add ${parsed.people.length} ${parsed.people.length === 1 ? 'person' : 'people'}`}
              </button>
            </div>

            <p className="admin__field-note">
              One per line or all on one, with or without names —
              <code> Jane Doe &lt;jane@x.com&gt;</code>, <code>Name, Organisation, address</code>, or bare addresses.
              {parsed.unreadable.length > 0 && (
                <span className="admin__verify-warn">
                  {' '}No address on {parsed.unreadable.length} line{parsed.unreadable.length === 1 ? '' : 's'}:
                  {' '}{parsed.unreadable.slice(0, 3).map((line) => `"${line}"`).join(', ')}
                  {parsed.unreadable.length > 3 ? '…' : ''} — those will be skipped.
                </span>
              )}
            </p>
          </form>

          {notice && (
            <p className={notice.kind === 'error' ? 'admin__invite-warning' : 'admin__field-note'}>{notice.text}</p>
          )}

          {contacts === null ? (
            <p className="admin__empty">Loading…</p>
          ) : contacts.length === 0 ? (
            <p className="admin__empty">Nobody added by hand yet</p>
          ) : (
            <div className="admin__table-wrap">
              <table className="admin__table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Organization</th>
                    <th>Note</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((contact) => {
                    const isEditing = editing?.email === contact.email

                    return (
                      <tr key={contact.email}>
                        <td>
                          {isEditing ? (
                            <div className="admin__manual-name">
                              <input
                                className="admin__input"
                                placeholder="First"
                                value={editing.firstName || ''}
                                onChange={(e) => setEditing({ ...editing, firstName: e.target.value })}
                              />
                              <input
                                className="admin__input"
                                placeholder="Last"
                                value={editing.lastName || ''}
                                onChange={(e) => setEditing({ ...editing, lastName: e.target.value })}
                              />
                            </div>
                          ) : (
                            contactName(contact)
                          )}
                        </td>
                        <td>
                          {contact.email}
                          {contact.optedOut && (
                            <span className="admin__verify-bad"> unsubscribed — will not be mailed</span>
                          )}
                          {!contact.optedOut && contact.undeliverable && (
                            <span className="admin__verify-bad"> undeliverable — will not be mailed</span>
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              className="admin__input"
                              value={editing.organization || ''}
                              onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
                            />
                          ) : (
                            contact.organization || <span className="admin__muted">—</span>
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              className="admin__input"
                              value={editing.note || ''}
                              onChange={(e) => setEditing({ ...editing, note: e.target.value })}
                            />
                          ) : (
                            contact.note || <span className="admin__muted">—</span>
                          )}
                        </td>
                        <td className="admin__link-actions">
                          {isEditing ? (
                            <>
                              <button className="admin__invite-toggle" onClick={saveEdit} disabled={busy}>Save</button>
                              <button className="admin__invite-toggle" onClick={() => setEditing(null)}>Cancel</button>
                            </>
                          ) : (
                            <>
                              <button
                                className="admin__invite-toggle"
                                onClick={() => setEditing({ ...contact })}
                                disabled={disabled}
                              >
                                Edit
                              </button>
                              <button
                                className="admin__invite-toggle"
                                onClick={() => removeContact(contact.email)}
                                disabled={disabled || busy}
                              >
                                Remove
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
