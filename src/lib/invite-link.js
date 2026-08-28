// Invitation links (server-only).
//
// An invitation link is a capped, revocable comp grant that is spent by
// *visiting a URL* rather than by typing a secret into the registration form.
// It exists because a whole class of guest can neither pay nor be discounted:
// Capitol Hill staff are legally barred from buying a conference ticket and
// from accepting a discount code, so both the Stripe path and the percent-off
// path are closed to them (Sara Totri, Aug 21 2026).
//
// Links ride on the InviteCode table. The atomic single-UPDATE claim, the use
// limit, the expiry and the revoke switch are exactly what a capped link
// needs, and were already proven there — a parallel table would have been the
// same invariants written a second time, with a second chance to get the race
// wrong.
//
// The path in the URL is both the address and the credential, so it is never
// echoed back into an error and the underlying `code` is never sent to the
// browser at all.

import { prisma } from '@/lib/prisma'
import { parseDomains, describeDomains } from '@/lib/invite-domains'
import { emailMatchesDomains, emailDomain } from '@/lib/verification'
import { getTicket, isInviteOnlyTicket } from '@/lib/tickets'
import { INVITE_TICKET_ID } from '@/lib/invite'
import {
  LINK_STATE,
  LINK_CONTACT,
  LINK_PATH_PATTERN,
  normalizeLinkPath,
  linkUrl,
  linkMessage,
} from '@/lib/invite-link-format'

// Re-exported so server callers have one import for links, while the browser
// keeps its Prisma-free path through invite-link-format.js.
export { LINK_STATE, LINK_CONTACT, LINK_PATH_PATTERN, normalizeLinkPath, linkUrl, linkMessage }

// What the landing page shows. Read-only: spends nothing, and returns only
// what is safe to render — never the code, never the raw use count.
export async function findInviteLink(input) {
  const path = normalizeLinkPath(input)
  if (!path || !LINK_PATH_PATTERN.test(path)) return { state: LINK_STATE.UNKNOWN }

  const record = await prisma.inviteCode.findUnique({ where: { linkPath: path } })
  if (!record) return { state: LINK_STATE.UNKNOWN }

  const domains = parseDomains(record.requiredDomains)
  const ticket = getTicket(record.ticketType) || getTicket(INVITE_TICKET_ID)

  const link = {
    path,
    label: record.label,
    headline: record.headline,
    logo: record.logo,
    domains,
    domainLabel: describeDomains(domains),
    ticketLabel: ticket?.label || 'Special Invite',
    ticketAccess: ticket?.access || null,
  }

  if (record.disabledAt) return { state: LINK_STATE.DISABLED, link }
  if (record.expiresAt && record.expiresAt <= new Date()) return { state: LINK_STATE.EXPIRED, link }
  if (record.usedCount >= record.maxUses) return { state: LINK_STATE.FULL, link }

  return { state: LINK_STATE.OPEN, link }
}

// Spends one seat on the link, atomically.
//
// The increment and the limit check are a single UPDATE for the same reason
// they are on redeemInviteCode(): a link that Sara forwards to a mailing list
// will have people racing on the last seat, and a read-then-write in JS hands
// out the 51st free ticket. `percentOff IS NULL` is belt-and-braces on top of
// the database CHECK — a link is always a full comp.
//
// The email is checked against the link's domain rule *here*, not only in the
// route, so no future caller can seat someone the client is not allowed to
// invite.
export async function redeemInviteLink(input, email) {
  const found = await findInviteLink(input)

  if (found.state !== LINK_STATE.OPEN) {
    return { ok: false, state: found.state, link: found.link }
  }

  const { link } = found
  if (link.domains.length && !emailMatchesDomains(email, link.domains)) {
    return { ok: false, state: LINK_STATE.WRONG_DOMAIN, link }
  }

  const claimed = await prisma.$queryRaw`
    UPDATE "InviteCode"
       SET "usedCount" = "usedCount" + 1
     WHERE "linkPath" = ${link.path}
       AND "disabledAt" IS NULL
       AND ("expiresAt" IS NULL OR "expiresAt" > NOW())
       AND "usedCount" < "maxUses"
       AND "percentOff" IS NULL
    RETURNING "id", "label", "ticketType"
  `

  // Lost the race for the last seat between the read above and this UPDATE.
  if (claimed.length !== 1) {
    return { ok: false, state: LINK_STATE.FULL, link }
  }

  // A ticketType that is not invite-only would comp a paid tier. It cannot get
  // in through /admin, but the fallback belongs next to the grant, not in a
  // validator three files away.
  const ticketType = isInviteOnlyTicket(claimed[0].ticketType)
    ? claimed[0].ticketType
    : INVITE_TICKET_ID

  return {
    ok: true,
    inviteCodeId: claimed[0].id,
    label: claimed[0].label,
    ticketType,
    // Which suffix actually matched, recorded on the registration so the desk
    // can see why this person was let in for free.
    matchedDomain: link.domains.length ? emailDomain(email) : null,
    link,
  }
}
