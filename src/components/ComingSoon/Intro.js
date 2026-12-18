import LogoLoop from './LogoLoop'
import './Intro.css'

// The opening screen: the logo alone on navy for a beat, then it lifts and the
// poster is underneath it.
//
// Three things make this safe to put in front of a page nobody has asked to
// wait for:
//
//  - It is in the HTML the server sends, so there is no frame of poster before
//    it. The usual way round, mounting it from an effect, shows the page and
//    then covers it up, which is worse than no opening screen at all.
//  - It lifts in CSS, on a delay, with the end state kept. No script runs for
//    the normal case, so a visitor whose JavaScript never arrives is not left
//    looking at a navy rectangle.
//  - It is decorative and empty to a screen reader. The poster underneath is
//    in the document from the first byte: nothing here hides the page from a
//    reader, a crawler or a share preview.
//
// The script is the two manners it needs. Once a visitor has seen it, it does
// not play again for the rest of their visit; and any attempt to get on with
// it, a click, a key, a scroll, a touch, takes it away at once. It writes a
// style rule rather than touching a class on the document, because the rule is
// outside React's tree and so cannot disagree with it at hydration.
const SKIP = `(function () {
  var KEY = 'hfw-intro-seen'
  var hide = function () {
    if (document.getElementById('hfw-intro-off')) return
    var s = document.createElement('style')
    s.id = 'hfw-intro-off'
    s.textContent = '.intro{display:none!important}'
    document.head.appendChild(s)
  }
  var seen = false
  try {
    seen = !!sessionStorage.getItem(KEY)
    sessionStorage.setItem(KEY, '1')
  } catch (e) {}
  if (seen) return hide()
  var events = ['pointerdown', 'keydown', 'wheel', 'touchstart']
  var skip = function () {
    hide()
    for (var i = 0; i < events.length; i++) window.removeEventListener(events[i], skip)
  }
  for (var i = 0; i < events.length; i++) window.addEventListener(events[i], skip, { passive: true })
})()`

export default function Intro() {
  return (
    <>
      {/* Ours, and a constant: nothing a visitor can reach gets into it. */}
      <script dangerouslySetInnerHTML={{ __html: SKIP }} />
      <div className="intro" aria-hidden="true">
        <LogoLoop className="intro__mark" alt="" />
      </div>
    </>
  )
}
