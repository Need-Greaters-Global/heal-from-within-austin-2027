// How long the opening lasts. Kept apart from Opening.js, with no browser in
// it, so the tests can run it.

// How long the logo is left in the middle of the screen. The whole turn is
// 7.5 s, which is longer than anyone wants to be kept from a page, so the
// opening takes the first change out of it and goes: the words, and then the
// H. The rest of the turn, the lectern and the helix, happens in the masthead
// a moment later, where it is a thing noticed rather than a thing waited for.
//
// 3.1 s is not picked, it is read off the file. The loop holds the words still
// for its first 1.4 s, spends the next second changing them into the H, and
// then holds the H from 2.4 s to 3.83 s. 3.1 s is the middle of that second
// stillness: a 700 ms margin either side, so the logo leaves as a finished
// thing and never half way between two, however far the loop and this timer
// have drifted apart.
export const LOOP = 3100

// Kept the same as ch-part-in in Opening.css, which is what actually moves the
// two halves; this is only how long until they are taken away again. It has
// the whole of the loop's opening stillness to happen in, so it is long enough
// to be a journey rather than an arrival.
export const PART = 950

// The poster is on its way by this long after the visitor asked for the page,
// whatever has or has not arrived. Without it a phone on a slow connection
// waited for the logo's file and then for its turn: ten seconds, measured on
// 2026-12-31.
export const LIMIT = 4500

// A logo too late for its turn is shown this long and goes as the words. It is
// inside the 1.4 s they stand still.
const GLANCE = 1100

// The logo has arrived, `now` milliseconds after the page was asked for: how
// much longer to hold it, and whether its halves have time to come together.
export function openingPlan(now) {
  const left = Math.max(0, LIMIT - now)
  return { wait: left >= LOOP ? LOOP : Math.min(left, GLANCE), part: left >= PART }
}
