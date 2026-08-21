// The note to hand an AI that is writing a campaign body somewhere else.
//
// Bodies are drafted wherever it is convenient and pasted into the dashboard as
// raw HTML, so the model on the other end never sees this system. Almost none
// of that matters — it can write whatever it likes — except for one thing it
// cannot possibly know: the unsubscribe link is minted per recipient and
// signed, so it is a merge tag rather than an address. Left to guess, a model
// writes its own opt-out line with an invented https://.../unsubscribe in it,
// which is a dead link on a bulk send and how a sending domain earns a spam
// reputation.
//
// Short on purpose. It is meant to be pasted onto the end of whatever prompt is
// already being used, not to replace it.

// The same markup the "Opt-out line" snippet inserts, so the line an AI writes
// and the one the dashboard offers are the same line.
export const UNSUBSCRIBE_SNIPPET =
  `<p style="margin: 24px 0 0; font-size: 12px; color: #7A8B9C;">Prefer not to receive these? <a href="{{unsubscribeUrl}}" style="color: #7A8B9C;">Unsubscribe</a>.</p>`

export function unsubscribePrompt() {
  return `UNSUBSCRIBE LINK — read this before you finish the email

End the HTML with an opt-out line. Use this exact block as the last element of the body:

${UNSUBSCRIBE_SNIPPET}

Rules for that link:
- Write {{unsubscribeUrl}} literally, braces and all. It is replaced at send time with a link signed for the one person receiving that copy.
- Never invent, guess, shorten or hardcode an unsubscribe URL, and never copy one out of another email. Those links are signed for a single address and do nothing for anybody else.
- It goes last, after the closing paragraph, and it is the only place in the body that opts anyone out.
- Inline style attributes only — no <style> block, no CSS class.
- If you also produce a plain-text version, put {{unsubscribeUrl}} on its own line at the end of it.

For context, not for you to write: the sending system appends its own small footer below your HTML, carrying the academy's name and the same signed link. The line above is the one inside the letter itself.`
}
