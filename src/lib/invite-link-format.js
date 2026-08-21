// The client-safe half of invitation links: states, path shape, and the copy
// shown when a link can no longer seat someone.
//
// Split from src/lib/invite-link.js for the same reason invite-format.js is
// split from invite.js — that module talks to the database, and importing it
// from the landing page would drag Prisma into the browser bundle.

export const LINK_STATE = {
  OPEN: 'open',
  FULL: 'full',
  EXPIRED: 'expired',
  DISABLED: 'disabled',
  UNKNOWN: 'unknown',
  // The link is fine and open — this registrant's email address is not.
  WRONG_DOMAIN: 'wrong-domain',
}

// Where someone is sent once a link can no longer seat them. Sara asked for
// "it looks like tickets have been claimed — please email" rather than a dead
// end, so every closed state carries this.
export const LINK_CONTACT = 'conference@pepmed.org'

// Lowercase, no slashes, no surrounding space — whatever ends up in the
// address bar collapses to what is stored. Kept deliberately narrow: the path
// is typed by hand into /admin and read off a forwarded email.
export const LINK_PATH_PATTERN = /^[a-z0-9][a-z0-9-]{2,47}$/

export function normalizeLinkPath(input) {
  return String(input ?? '').trim().toLowerCase().replace(/^\/+|\/+$/g, '')
}

export function linkUrl(origin, path) {
  return `${String(origin).replace(/\/+$/, '')}/invite/${path}`
}

const MESSAGES = {
  [LINK_STATE.UNKNOWN]: 'This invitation link is not valid.',
  [LINK_STATE.FULL]: 'All of the complimentary passes on this invitation have been claimed.',
  [LINK_STATE.EXPIRED]: 'This invitation has expired.',
  [LINK_STATE.DISABLED]: 'This invitation is no longer active.',
}

export function linkMessage(state, link) {
  if (state === LINK_STATE.WRONG_DOMAIN) {
    const needed = link?.domainLabel || 'an eligible'
    return `This invitation is limited to ${needed} email addresses. Please register with your government address.`
  }
  return MESSAGES[state] || MESSAGES[LINK_STATE.UNKNOWN]
}
