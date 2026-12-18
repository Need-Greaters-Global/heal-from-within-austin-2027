'use client'

import { useEffect } from 'react'
import './Opening.css'

// The opening: the logo plays its whole turn in the middle of the screen, and
// then goes and sits in the masthead while the poster arrives around it.
//
// It is one element the whole way through. The logo in the middle of the
// screen IS the masthead's logo, held out of place by a transform, so there is
// no hand-off between a big copy and a small one and nothing to keep in step:
// what finishes the turn is what ends up at the top left.
//
// What is in front of the visitor, in order: navy, the logo at poster size
// turning through the words, the H, the lectern and the helix and back to the
// words, then the logo moving up to the masthead as the ground, the table of
// facts and the line underneath come up around it.
const SEEN = 'hfw-opening-seen'
const HOLD = 'hfw-opening-hold'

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
const LOOP = 3100

// The move, and the gap before the page is left alone again.
const MOVE = 980
const CLEAR = MOVE + 420

// If the logo never arrives, nobody is kept waiting on it.
const BACKSTOP = LOOP + 3000

// Run before the browser paints, so the poster is never seen before it is
// held: the page is a navy rectangle from the first frame until the component
// below takes over. It writes a style rule rather than touching a class on the
// document, because the rule is outside React's tree and so cannot disagree
// with it at hydration.
//
// Everything it does is conditional on this script running at all. A visitor
// with no JavaScript, or whose bundle never arrives, is held for four seconds
// at the outside and then simply gets the poster: the opening is the thing
// that is lost, never the page.
const HOLD_SCRIPT = `(function () {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (sessionStorage.getItem('${SEEN}')) return
    sessionStorage.setItem('${SEEN}', '1')
  } catch (e) {}
  var s = document.createElement('style')
  s.id = '${HOLD}'
  s.textContent = '.ch__inner,.ch__media{opacity:0}.cookie{visibility:hidden;opacity:0}'
  document.head.appendChild(s)
  window.__hfwOpening = 1
  setTimeout(function () {
    var n = document.getElementById('${HOLD}')
    if (!n) return
    n.remove()
    delete window.__hfwOpening
  }, 4000)
})()`

export default function Opening() {
  useEffect(() => {
    if (!window.__hfwOpening) return undefined

    const ch = document.querySelector('.ch')
    const mark = ch && ch.querySelector('.ch__mark img')
    const held = document.getElementById(HOLD)

    if (!ch || !mark) {
      if (held) held.remove()
      return undefined
    }

    // Where the logo has to go to be in the middle of the screen. The
    // transform is cleared first so the box measured is the one the masthead
    // gave it, not the one this function last moved it to.
    const place = () => {
      mark.style.transform = ''
      const box = mark.getBoundingClientRect()
      const scale =
        parseFloat(
          getComputedStyle(mark).getPropertyValue('--ch-open-scale'),
        ) || 1
      const x = Math.round(window.innerWidth / 2 - (box.left + box.width / 2))
      const y = Math.round(window.innerHeight / 2 - (box.top + box.height / 2))
      mark.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`
    }

    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart']
    let timer = 0
    let backstop = 0
    let settled = false

    // The move up. Taking the opening class off is what lets the rest of the
    // poster back, and clearing the transform is what sends the logo home; the
    // settling class is only there to put a transition on both.
    const settle = () => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      window.clearTimeout(backstop)
      stop()
      delete window.__hfwOpening
      ch.classList.add('ch--settling')
      ch.classList.remove('ch--opening')
      mark.style.transform = ''
      window.setTimeout(() => {
        ch.classList.remove('ch--settling')
        mark.style.removeProperty('transform')
      }, CLEAR)
    }

    const stop = () => {
      for (const event of events) window.removeEventListener(event, settle)
      window.removeEventListener('resize', place)
    }

    ch.classList.add('ch--opening')
    place()
    if (held) held.remove()

    // Any sign that the visitor would rather get on with it ends the opening
    // there and then. It still moves, it just stops waiting.
    for (const event of events)
      window.addEventListener(event, settle, { passive: true })
    window.addEventListener('resize', place)

    // The loop starts itself when the file arrives, not when this runs, so the
    // turn is timed from there. Otherwise a slow connection spends the first
    // seconds of the opening on a logo that has not started moving yet, and
    // the move up lands somewhere in the middle of the turn rather than at the
    // end of it. The backstop is for the file that never comes at all.
    const run = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, LOOP)
    }

    if (mark.complete && mark.naturalWidth) run()
    else {
      mark.addEventListener('load', run, { once: true })
      mark.addEventListener('error', settle, { once: true })
    }
    backstop = window.setTimeout(settle, BACKSTOP)

    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(backstop)
      mark.removeEventListener('load', run)
      mark.removeEventListener('error', settle)
      stop()
      ch.classList.remove('ch--opening', 'ch--settling')
      mark.style.removeProperty('transform')
    }
  }, [])

  return <script dangerouslySetInnerHTML={{ __html: HOLD_SCRIPT }} />
}
