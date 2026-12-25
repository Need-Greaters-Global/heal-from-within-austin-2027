// What a message sent through /api/contact is about, when the page it came from
// already knows. The label is put in front of the stored message, so a
// sponsorship inquiry can be told apart in /admin and in the notification mail
// without a new column.
//
// Applied on the server, AFTER the spam guard: the guard judges the words the
// sender typed, and a label with a space in it would hide a one-word message
// from it.
const TOPICS = new Map([['sponsorship', 'Sponsorship']])

export function topicLabel(topic) {
  return TOPICS.get(topic) ?? null
}

export function withTopic(message, topic) {
  const label = topicLabel(topic)
  if (!label) return message || null
  return `[${label}] ${message || ''}`.trim()
}
