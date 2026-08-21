import { MERGE_TAGS } from './campaign'
import { SITE_URL } from '@/lib/site'

// The brief to hand an AI that is writing a campaign body somewhere else.
//
// The dashboard takes raw HTML, which means the drafting can happen anywhere —
// and usually does. What the model on the other end cannot know is this
// system's half of the contract: that a wrapper and a footer are added on the
// way out, that URLs are merge tags rather than addresses, and above all that
// the unsubscribe link is minted per recipient and signed. Left to guess, a
// model writes its own footer with an invented https://.../unsubscribe in it —
// a dead link on a bulk send, which is how a domain earns a spam reputation.
//
// Built from MERGE_TAGS and the renderer's own rules rather than retyped, so
// the brief cannot drift from what the send actually does.

const RULES = `OUTPUT
1. Output ONLY the body markup — no <!DOCTYPE>, <html>, <head> or <body> tags. The system wraps what you write.
2. Do NOT write a footer, signature, postal address, or unsubscribe line. One is appended to every send automatically, and a second one looks like a mistake.
3. If you want an opt-out inside the body as well, use the merge tag {{unsubscribeUrl}} as the href. NEVER invent, guess or hardcode an unsubscribe URL — the real one is signed per recipient and only that tag produces it.

MERGE TAGS (resolved per recipient at send time — write the tag, not the value)
__TAGS__

LINKS
- Use {{registerUrl}} and {{siteUrl}} instead of typing the domain.
- Any other link must be a full absolute https:// URL.

EMAIL-SAFE HTML ONLY
- Inline style="" attributes only. No <style> blocks, no CSS classes, no external stylesheets, no web fonts.
- No <script>, no event handlers, no JavaScript — they are stripped before sending.
- No flexbox, no grid, no position. Use <table role="presentation"> for any multi-column layout.
- Font stack: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif.
- Images need an absolute https:// src, an alt, and a width attribute. Assume images may be blocked.
- Maximum width 600px.
- A text-only version is generated automatically by stripping the tags, so never let layout alone carry meaning.

TWO LAYOUTS
- Default: the wrapper already provides a white 600px card with 40px padding and a "PEPMED 2026" wordmark above your content. Start straight at a heading or a paragraph.
- Edge-to-edge: to control the full width and your own background colours, make the FIRST line of your output exactly <!-- full-bleed -->. That drops the white card and the wordmark; the footer is still added, on a dark band (#0B1B29).

BRAND
- Ink #1A2B3C · teal #5B9EA5 · body text #4A5B6C · muted #7A8B9C · rules #E2E8F0 · light background #F6F8FA · dark #0B1B29.
- Voice: a serious medical and policy congress writing to physicians, researchers and legislators. Warm but not chatty; no exclamation marks, no marketing hype, no emoji.

ALSO GIVE ME
A subject line (under 60 characters) and a preview line (under 90 characters) as separate lines above the HTML — they are separate fields in the dashboard, not part of the body.`

export function campaignPrompt() {
  const tags = MERGE_TAGS.map((t) => `- ${t.tag} — ${t.description}`).join('\n')

  return `You are writing the body of an HTML email for PepMed 2026 — the Regenerative Health World Congress, hosted by the American Academy of Peptide Medicine. September 17–18, 2026, Washington, DC. ${SITE_URL}

${RULES.replace('__TAGS__', tags)}

THE EMAIL I WANT
<describe it here: who it goes to, what it announces, what you want them to do>`
}
