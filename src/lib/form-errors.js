const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// The first field that needs attention, with the sentence that says so. One at
// a time, because a message about three fields at once does not say which one
// is wrong, and a screen reader has to be taken to one of them.
export function firstProblem(values, rules) {
  for (const { field, message, format, invalid } of rules) {
    const value = String(values[field] || '').trim()
    if (!value) return { field, message }
    if (format === 'email' && !EMAIL.test(value)) return { field, message: invalid }
  }
  return null
}
