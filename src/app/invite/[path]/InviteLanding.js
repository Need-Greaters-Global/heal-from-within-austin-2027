'use client'

import { useState } from 'react'
import InviteForm from './InviteForm'
import { LINK_STATE, LINK_CONTACT, linkMessage } from '@/lib/invite-link-format'

// The right-hand column of an invitation page: either the sign-up form, or the
// panel explaining why it can no longer be used.
//
// It owns that choice on the client because the last seat can go while someone
// is filling the form in. The server decides what to render first; a 403 from
// the submit moves it here, so the loser of that race gets the same "all
// claimed, please email" panel as someone who opened the link a minute later —
// not an error on a button that will never work again.

export default function InviteLanding({ initialState, link }) {
  const [state, setState] = useState(initialState)

  if (state === LINK_STATE.OPEN) {
    return <InviteForm link={link} onExhausted={setState} />
  }

  return (
    <div className="rp-main__form-card il-closed">
      <h2 className="rp-main__form-title">
        {state === LINK_STATE.FULL ? 'All Passes Claimed' : 'Invitation Closed'}
      </h2>
      <p className="il-closed__text">{linkMessage(state, link)}</p>
      <p className="il-closed__text">
        If you would still like to attend PepMed 2026, please email us and we will do our best
        to accommodate you.
      </p>
      <a className="il-closed__cta" href={`mailto:${LINK_CONTACT}?subject=PepMed%202026%20invitation`}>
        {LINK_CONTACT}
      </a>
    </div>
  )
}
