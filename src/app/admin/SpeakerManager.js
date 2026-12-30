'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { LIMITS, SOCIALS, initials } from '@/lib/speakers'
import { shrinkPhoto } from './shrink-photo'
import './speakers.css'

// The people on stage: add, edit, order, publish, remove. A new speaker is
// hidden until somebody presses Publish, so an unfinished entry or an
// unannounced name never reaches the site by accident.

const EMPTY = {
  name: '',
  title: '',
  organization: '',
  tag: '',
  bio: '',
  linkedin: '',
  instagram: '',
  x: '',
  tiktok: '',
}

const FIELDS = [
  { key: 'name', label: 'Name', placeholder: 'Jane Doe, MD' },
  { key: 'title', label: 'Title', placeholder: 'Founder and medical director' },
  { key: 'organization', label: 'Organization', placeholder: 'Clinic, company or university' },
  { key: 'tag', label: 'Tag', placeholder: 'Keynote, Medical, Policy' },
  { key: 'linkedin', label: SOCIALS.linkedin.label, placeholder: 'linkedin.com/in/janedoe' },
  { key: 'instagram', label: SOCIALS.instagram.label, placeholder: '@janedoe' },
  { key: 'x', label: SOCIALS.x.label, placeholder: '@janedoe' },
  { key: 'tiktok', label: SOCIALS.tiktok.label, placeholder: '@janedoe' },
]

// The public address refuses an unpublished speaker, so the panel fetches the
// picture with its own password and shows the bytes.
function Thumb({ speaker, secret }) {
  const [src, setSrc] = useState(null)

  useEffect(() => {
    if (!speaker.photoUpdatedAt) return undefined
    let url = null
    let cancelled = false
    fetch(`/api/admin/speakers/${speaker.id}/photo`, { headers: { Authorization: `Bearer ${secret}` } })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!blob || cancelled) return
        url = URL.createObjectURL(blob)
        setSrc(url)
      })
      .catch(() => {})
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
      setSrc(null)
    }
  }, [speaker.id, speaker.photoUpdatedAt, secret])

  return src ? (
    <img className="spm__thumb" src={src} alt="" />
  ) : (
    <span className="spm__thumb spm__thumb--none">{initials(speaker.name)}</span>
  )
}

export default function SpeakerManager({ secret }) {
  const [speakers, setSpeakers] = useState(null)
  const [editing, setEditing] = useState(null) // null | 'new' | speaker id
  const [draft, setDraft] = useState(EMPTY)
  const [photo, setPhoto] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const form = useRef(null)
  const opened = useRef(EMPTY) // the draft as it was when the form opened

  const call = useCallback(
    async (path, method = 'GET', body) => {
      const isBlob = body instanceof Blob
      const res = await fetch(`/api/admin/speakers${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${secret}`,
          'Content-Type': isBlob ? body.type : 'application/json',
        },
        body: body === undefined ? undefined : isBlob ? body : JSON.stringify(body),
      })
      const result = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(result.error || 'Something went wrong. Nothing was saved.')
      return result
    },
    [secret],
  )

  const load = useCallback(async () => {
    const { speakers: rows } = await call('')
    setSpeakers(rows)
  }, [call])

  // Runs one change, reloads the list, and says so if it did not work.
  const run = useCallback(
    async (change) => {
      setBusy(true)
      setError('')
      try {
        await change()
        await load()
      } catch (problem) {
        setError(problem.message)
      } finally {
        setBusy(false)
      }
    },
    [load],
  )

  useEffect(() => {
    run(async () => {})
  }, [run])

  // The form sits above the list, which may be forty people long: without this,
  // Edit on somebody near the end looks like it did nothing.
  useEffect(() => {
    if (!editing) return
    form.current.scrollIntoView({ block: 'start' })
    form.current.elements.name.focus({ preventScroll: true })
  }, [editing])

  // True when nothing typed would be lost, or when losing it was agreed to.
  const mayLeave = () => {
    const changed = photo || Object.keys(EMPTY).some((key) => draft[key] !== opened.current[key])
    return !editing || !changed || window.confirm('Discard the changes that are not saved?')
  }

  const close = () => {
    if (!mayLeave()) return
    setError('')
    setEditing(null)
  }

  const open = (speaker) => {
    if (!mayLeave()) return
    setError('')
    setPhoto(null)
    setEditing(speaker ? speaker.id : 'new')
    const next = speaker
      ? Object.fromEntries(Object.keys(EMPTY).map((key) => [key, speaker[key] || '']))
      : EMPTY
    opened.current = next
    setDraft(next)
  }

  const save = (event) => {
    event.preventDefault()
    run(async () => {
      // Prepared first: a picture that cannot be read stops the save before
      // anything is written.
      const blob = photo ? await shrinkPhoto(photo) : null
      const { speaker } =
        editing === 'new'
          ? await call('', 'POST', draft)
          : await call('', 'PATCH', { id: editing, ...draft })
      // Should the picture fail now, pressing Save again edits this row
      // instead of adding the person a second time.
      setEditing(speaker.id)
      if (blob) await call(`/${speaker.id}/photo`, 'PUT', blob)
      setEditing(null)
    })
  }

  const move = (index, step) => {
    const order = speakers.map((s) => s.id)
    const [id] = order.splice(index, 1)
    order.splice(index + step, 0, id)
    run(() => call('', 'PATCH', { order }))
  }

  const remove = (speaker) => {
    if (!window.confirm(`Remove ${speaker.name}? This cannot be undone.`)) return
    if (editing === speaker.id) setEditing(null)
    run(() => call('', 'DELETE', { id: speaker.id }))
  }

  const current = speakers?.find((s) => s.id === editing)
  const live = speakers?.filter((s) => s.published).length ?? 0

  return (
    <div className="admin__card">
      <div className="admin__card-header">
        <h3 className="admin__card-title">
          Speakers ({live} on the site, {(speakers?.length ?? 0) - live} hidden)
        </h3>
        <button className="admin__export" onClick={() => open(null)} disabled={busy}>
          Add speaker
        </button>
      </div>

      {error ? (
        <p className="admin__invite-warning" role="alert">
          {error}
        </p>
      ) : null}

      {editing ? (
        <form className="spm__form" ref={form} onSubmit={save}>
          {FIELDS.map((field) => (
            <label className="spm__field" key={field.key}>
              <span>{field.label}</span>
              <input
                name={field.key}
                value={draft[field.key]}
                maxLength={LIMITS[field.key] || 300}
                placeholder={field.placeholder}
                required={field.key === 'name'}
                onChange={(e) => setDraft({ ...draft, [field.key]: e.target.value })}
              />
            </label>
          ))}
          <label className="spm__field">
            <span>{current?.photoUpdatedAt ? 'Replace photo' : 'Photo'}</span>
            <input
              name="photo"
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files[0] || null)}
            />
          </label>
          <label className="spm__field spm__field--wide">
            <span>Biography</span>
            <textarea
              name="bio"
              rows={6}
              value={draft.bio}
              maxLength={LIMITS.bio}
              onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
            />
          </label>
          <div className="spm__buttons">
            <button className="admin__action-btn admin__action-btn--primary" type="submit" disabled={busy}>
              {busy ? 'Saving' : 'Save'}
            </button>
            <button className="admin__action-btn" type="button" onClick={close} disabled={busy}>
              Cancel
            </button>
            {current?.photoUpdatedAt ? (
              <button
                className="admin__action-btn"
                type="button"
                disabled={busy}
                onClick={() => run(() => call(`/${current.id}/photo`, 'DELETE'))}
              >
                Remove photo
              </button>
            ) : null}
          </div>
        </form>
      ) : null}

      {speakers === null ? (
        <p className="admin__empty">{error ? 'The list could not be loaded.' : 'Loading'}</p>
      ) : speakers.length === 0 ? (
        <p className="admin__empty">No speakers yet. The site shows no speakers section until one is published.</p>
      ) : (
        <ol className="spm__list">
          {speakers.map((speaker, i) => (
            <li className="spm__row" key={speaker.id}>
              <Thumb speaker={speaker} secret={secret} />
              <div className="spm__who">
                <strong>{speaker.name}</strong>
                <span>{[speaker.title, speaker.organization].filter(Boolean).join(', ') || 'No title yet'}</span>
              </div>
              <span className={`spm__state ${speaker.published ? 'spm__state--live' : ''}`}>
                {speaker.published ? 'On the site' : 'Hidden'}
              </span>
              <div className="spm__buttons">
                <button
                  className="admin__action-btn"
                  aria-label={`Move ${speaker.name} up`}
                  disabled={busy || i === 0}
                  onClick={() => move(i, -1)}
                >
                  ↑
                </button>
                <button
                  className="admin__action-btn"
                  aria-label={`Move ${speaker.name} down`}
                  disabled={busy || i === speakers.length - 1}
                  onClick={() => move(i, 1)}
                >
                  ↓
                </button>
                <button
                  className={`admin__action-btn ${speaker.published ? '' : 'admin__action-btn--primary'}`}
                  disabled={busy}
                  onClick={() => run(() => call('', 'PATCH', { id: speaker.id, published: !speaker.published }))}
                >
                  {speaker.published ? 'Hide' : 'Publish'}
                </button>
                <button className="admin__action-btn" disabled={busy} onClick={() => open(speaker)}>
                  Edit
                </button>
                <button
                  className="admin__action-btn admin__action-btn--danger"
                  disabled={busy}
                  onClick={() => remove(speaker)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
