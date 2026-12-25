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
const CLEAR = MOVE + 1600

// The lockup arrives in two pieces and they meet in the middle: Heal From
// Within from the left, the academy from the right. Ali asked for this on
// 2026-12-18.
//
// Both pieces are the masthead's own picture, each clipped to one side of the
// gap the rule sits in and laid over the real one while it is held at nothing.
// They are drawn from the file already being fetched, so there is no second
// asset and nothing to keep in step, and the whole move happens inside the
// loop's opening stillness, where every frame is the same frame: putting the
// picture back at the end swaps like for like, with no seam to see.
//
// 0.316 is where the cut falls, read off the file like the timings: the
// conference mark ends at 447 of 1600 and the academy begins at 674, so a cut
// at 506 is in clear space, and the rule at 560 travels in with the academy.
const SPLIT = 0.316

// Kept the same as ch-part-in in Opening.css, which is what actually moves
// them; this is only how long until the pieces are taken away again. It has
// the whole of the loop's opening stillness to happen in, so it is long
// enough to be a journey rather than an arrival.
const PART = 950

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
    // The film behind the poster waits for this. Reduced motion never starts
    // it: the stylesheet takes it out of the page there and the still carries
    // the ground instead.
    const film = document.querySelector('.ch__shot--film')
    const still = () =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Fetch it, but do not start it. Called once the logo has arrived, so the
    // two never compete for the connection, and by the time the poster is
    // uncovered there is something buffered to show.
    const prime = () => {
      if (!film || still()) return
      film.preload = 'auto'
      film.load()
    }

    const roll = () => {
      if (!film || still()) return
      const started = film.play()
      if (started && started.catch) started.catch(() => {})
    }

    // No opening to wait for: a second visit in the same session, or a
    // visitor who asked for less motion. The page is already there, so the
    // film starts with it.
    if (!window.__hfwOpening) {
      prime()
      roll()
      return undefined
    }

    const ch = document.querySelector('.ch')
    const mark = ch && ch.querySelector('.ch__mark img')
    const held = document.getElementById(HOLD)

    if (!ch || !mark) {
      if (held) held.remove()
      prime()
      roll()
      return undefined
    }

    // Where the logo has to go to be in the middle of the screen. The
    // transform is cleared first so the box measured is the one the masthead
    // gave it, not the one this function last moved it to.
    const place = () => {
      unpart()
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
    let parting = 0
    let pieces = null
    let settled = false

    // Only the wide lockup comes in two pieces. The narrow one is the
    // conference mark on its own, with the academy under it rather than
    // beside it, so there is nothing to bring together and a cut down the
    // middle would cut the logo in half.
    const source = mark.currentSrc || mark.src
    const band = source.indexOf('with-aapm') !== -1

    const unpart = () => {
      if (!pieces) return
      window.clearTimeout(parting)
      pieces.remove()
      pieces = null
      mark.style.opacity = '1'
    }

    const part = () => {
      const box = mark.getBoundingClientRect()
      const cut = box.left + box.width * SPLIT
      pieces = document.createElement('div')
      pieces.className = 'ch__parts'
      pieces.style.cssText = `left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px`

      // Each piece starts off its own side of the screen. They are different
      // widths, so they travel different distances to arrive together.
      const sides = [
        [`inset(0 ${(1 - SPLIT) * 100}% 0 0)`, -(cut + 24)],
        [`inset(0 0 0 ${SPLIT * 100}%)`, window.innerWidth - cut + 24],
      ]
      for (const [clip, from] of sides) {
        const piece = document.createElement('div')
        piece.className = 'ch__part'
        piece.style.backgroundImage = `url("${source}")`
        piece.style.clipPath = clip
        piece.style.setProperty('--ch-part-from', `${Math.round(from)}px`)
        pieces.appendChild(piece)
      }

      // The picture itself is held at nothing rather than hidden: an image
      // that is not rendered may stop playing, and the loop would then be
      // somewhere other than where the timer below believes it is.
      mark.style.animation = 'none'
      mark.style.opacity = '0'
      document.body.appendChild(pieces)
      parting = window.setTimeout(unpart, PART)
    }

    // The move up. Taking the opening class off is what lets the rest of the
    // poster back, and clearing the transform is what sends the logo home; the
    // settling class is only there to put a transition on both.
    const settle = () => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      window.clearTimeout(backstop)
      unpart()
      roll()
      stop()
      delete window.__hfwOpening
      ch.classList.add('ch--settling')
      ch.classList.remove('ch--opening')
      mark.style.transform = ''
      window.setTimeout(() => {
        ch.classList.remove('ch--settling')
        mark.style.removeProperty('transform')
        mark.style.removeProperty('opacity')
        mark.style.removeProperty('animation')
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
      prime()
      if (band) part()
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
      unpart()
      mark.removeEventListener('load', run)
      mark.removeEventListener('error', settle)
      stop()
      ch.classList.remove('ch--opening', 'ch--settling')
      mark.style.removeProperty('transform')
      mark.style.removeProperty('opacity')
      mark.style.removeProperty('animation')
    }
  }, [])

  return <script dangerouslySetInnerHTML={{ __html: HOLD_SCRIPT }} />
}
