// Anything a visitor typed, on its way into an HTML email.
//
// It lived inside /api/contact until the announcement list started sending
// one too. Both put a stranger's name and address into markup we compose, and
// a name is allowed to contain an angle bracket, so neither may interpolate
// it raw.
export function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
}
